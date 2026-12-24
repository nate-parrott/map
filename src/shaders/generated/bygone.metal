// language: metal2.4
#include <metal_stdlib>
#include <simd/simd.h>

using metal::uint;

struct type_3 {
    metal::float4 inner[32];
};
struct type_4 {
    metal::float4 inner[4];
};
struct Frame {
    metal::float4x4 view_proj;
    metal::float4x4 light_view_proj;
    metal::float4x4 light_uv;
    metal::float4x4 occl_view_proj;
    metal::float4x4 occl_uv;
    metal::float4 eye;
    metal::float4 sun_dir;
    metal::float4 sun_color;
    metal::float4 sky_color;
    metal::float4 bounce_color;
    metal::float4 params;
    metal::float4 grain_a;
    metal::float4 grain_b;
    metal::float4 ground_rect;
    metal::float4 viewport;
    metal::float4 env;
    metal::float4 sky;
    metal::float4 fall;
    metal::float4 cloud_a;
    metal::float4 cloud_b;
    type_3 fill_color;
    type_3 fill_style;
    type_3 line_color;
    type_3 line_casing;
    type_4 zoom_history;
    metal::float4 rise;
    metal::float4 lamp_a;
    metal::float4 lamp_b;
    metal::float4 street;
    metal::float4 near;
    metal::float4 far;
    metal::float4 signs;
    metal::float4 wave;
    metal::float4 tide;
};
struct Draw {
    metal::float4 origin;
    metal::float4 size;
    metal::float4 misc;
};
struct VOut {
    metal::float4 pos;
    metal::float2 uv;
    float along;
    float kind;
    metal::float3 color;
    metal::float2 world;
    float half_width;
    char _pad7[4];
};

float since_front(
    metal::float2 p,
    constant Frame& frame
) {
    metal::float4 _e3 = frame.wave;
    metal::float2 d = p - _e3.xy;
    float wander = (13.0 * metal::sin((d.x * 0.021) + (1.3 * metal::sin(d.y * 0.013)))) + (11.0 * metal::sin((d.y * 0.027) - (d.x * 0.011)));
    float _e33 = frame.wave.z;
    float _e40 = frame.wave.w;
    return ((_e33 - metal::length(d)) - wander) * _e40;
}

float ground_share(
    metal::float2 p_1,
    constant Frame& frame
) {
    float _e4 = frame.tide.x;
    if (_e4 == 0.0) {
        return 1.0;
    }
    float _e8 = since_front(p_1, frame);
    float _e12 = frame.tide.x;
    if (_e12 == 1.0) {
        return (_e8 > 0.35) ? 0.0 : 1.0;
    }
    return metal::smoothstep(-0.35, 0.35, _e8);
}

metal::float2 tile_to_world(
    metal::float2 p_2,
    constant Draw& draw
) {
    float _e4 = draw.origin.x;
    float _e9 = draw.origin.z;
    float _e15 = draw.origin.y;
    float _e20 = draw.origin.z;
    return metal::float2(_e4 + (p_2.x * _e9), _e15 - (p_2.y * _e20));
}

bool in_part(
    metal::float2 p_3,
    constant Draw& draw
) {
    bool local_4 = {};
    bool local_5 = {};
    bool local_6 = {};
    float code = draw.misc.w;
    if (code <= 0.0) {
        return true;
    }
    float row = metal::floor(code / 16384.0);
    float col = metal::floor((code - (row * 16384.0)) / 128.0);
    metal::float2 q = (p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - metal::float2(col, row);
    if (q.x >= 0.0) {
        local_4 = q.y >= 0.0;
    } else {
        local_4 = false;
    }
    bool _e35 = local_4;
    if (_e35) {
        local_5 = q.x < 1.0;
    } else {
        local_5 = false;
    }
    bool _e42 = local_5;
    if (_e42) {
        local_6 = q.y < 1.0;
    } else {
        local_6 = false;
    }
    bool _e49 = local_6;
    return _e49;
}

bool world_in_part(
    metal::float2 w_1,
    constant Draw& draw
) {
    float _e5 = draw.origin.x;
    float _e10 = draw.origin.y;
    float _e17 = draw.origin.z;
    bool _e20 = in_part(metal::float2(w_1.x - _e5, _e10 - w_1.y) / metal::float2(_e17), draw);
    return _e20;
}

struct vs_mainInput {
    metal::float2 pos [[attribute(0)]];
    metal::float2 slot [[attribute(1)]];
    metal::float2 ext [[attribute(2)]];
    metal::float3 misc [[attribute(3)]];
    metal::float4 color [[attribute(4)]];
};
struct vs_mainOutput {
    metal::float4 pos [[position]];
    metal::float2 uv [[user(loc0), center_perspective]];
    float along [[user(loc1), center_perspective]];
    float kind [[user(loc2), flat]];
    metal::float3 color [[user(loc3), center_perspective]];
    metal::float2 world [[user(loc4), center_perspective]];
    float half_width [[user(loc5), flat]];
};
vertex vs_mainOutput vs_main(
  vs_mainInput varyings [[stage_in]]
, constant Frame& frame [[buffer(8)]]
, constant Draw& draw [[buffer(9)]]
) {
    const auto pos = varyings.pos;
    const auto slot = varyings.slot;
    const auto ext = varyings.ext;
    const auto misc = varyings.misc;
    const auto color = varyings.color;
    VOut o = {};
    float hw = {};
    bool local = {};
    bool local_1 = {};
    bool local_2 = {};
    metal::float2 w = {};
    bool stop = misc.z > 3.5;
    float zoom = frame.params.x;
    float _e16 = draw.size.x;
    hw = _e16 * ((misc.z > 1.5) ? 0.42 : 0.5);
    if (misc.z > 2.5) {
        local = !(stop);
    } else {
        local = false;
    }
    bool horse = local;
    if (horse) {
        float _e36 = draw.size.x;
        hw = (_e36 * 0.34) * metal::smoothstep(13.4, 14.2, zoom);
    }
    if (misc.z > 0.5) {
        local_1 = !(horse);
    } else {
        local_1 = false;
    }
    bool _e50 = local_1;
    if (_e50) {
        local_2 = !(stop);
    } else {
        local_2 = false;
    }
    bool _e55 = local_2;
    if (_e55) {
        float _e56 = hw;
        float _e57 = hw;
        float _e61 = draw.size.y;
        hw = metal::mix(_e56, metal::max(_e57, 2.2 * _e61), metal::smoothstep(14.2, 15.4, zoom));
    }
    if (stop) {
        float _e72 = draw.size.x;
        hw = (_e72 * 0.78) * metal::smoothstep(12.2, 13.4, zoom);
    }
    float _e79 = hw;
    float _e82 = hw;
    float over = (_e79 + 0.75) / metal::max(_e82, 0.01);
    metal::float2 _e86 = tile_to_world(pos, draw);
    float _e91 = hw;
    float _e95 = hw;
    w = _e86 + ((metal::float2(ext.x, -(ext.y)) * (_e91 + 0.75)) * ((_e95 < 0.05) ? 0.0 : 1.0));
    metal::float2 _e104 = w;
    float _e112 = draw.size.x;
    w = _e104 + (metal::float2(slot.x, -(slot.y)) * _e112);
    metal::float4x4 _e118 = frame.view_proj;
    metal::float2 _e119 = w;
    o.pos = _e118 * metal::float4(_e119, 0.0, 1.0);
    o.uv = (stop ? ext : metal::float2(misc.x, 0.0)) * over;
    float _e135 = draw.origin.z;
    o.along = misc.y * metal::exp2(metal::floor(metal::log2(_e135 / 7.0)));
    o.kind = misc.z;
    o.color = color.xyz;
    metal::float2 _e147 = w;
    o.world = _e147;
    float _e149 = hw;
    o.half_width = _e149;
    VOut _e150 = o;
    const auto _tmp = _e150;
    return vs_mainOutput { _tmp.pos, _tmp.uv, _tmp.along, _tmp.kind, _tmp.color, _tmp.world, _tmp.half_width };
}


struct fs_mainInput {
    metal::float2 uv [[user(loc0), center_perspective]];
    float along [[user(loc1), center_perspective]];
    float kind [[user(loc2), flat]];
    metal::float3 color_1 [[user(loc3), center_perspective]];
    metal::float2 world [[user(loc4), center_perspective]];
    float half_width [[user(loc5), flat]];
};
struct fs_mainOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment fs_mainOutput fs_main(
  fs_mainInput varyings_1 [[stage_in]]
, metal::float4 pos_1 [[position]]
, constant Frame& frame [[buffer(8)]]
, constant Draw& draw [[buffer(9)]]
) {
    const VOut i = { pos_1, varyings_1.uv, varyings_1.along, varyings_1.kind, varyings_1.color_1, varyings_1.world, varyings_1.half_width };
    metal::float3 c = {};
    bool local_3 = {};
    float d_1 = metal::length(i.uv);
    float aa = 1.0 / metal::max(i.half_width, 0.5);
    float zoom_1 = frame.params.x;
    float _e13 = ground_share(i.world, frame);
    float t = metal::abs(metal::fract(i.along) - 0.5) * 2.0;
    float _e24 = draw.origin.z;
    float grown = metal::fract(metal::log2(_e24 / 7.0));
    float nz = metal::sqrt(metal::max(0.0, 1.0 - metal::min(d_1 * d_1, 1.0)));
    metal::float3 cream = metal::float3(0.97, 0.93, 0.84);
    if (i.kind > 3.5) {
        float a = 1.0 - metal::smoothstep(1.0 - aa, 1.0 + (aa * 0.5), d_1);
        metal::float3 c_1 = metal::mix(cream, i.color * 0.75, metal::smoothstep(0.62 - aa, 0.62 + aa, d_1));
        return fs_mainOutput { metal::float4(c_1 * a, a) * _e13 };
    }
    float alpha = (1.0 - metal::smoothstep(1.0 - aa, 1.0 + (aa * 0.5), d_1)) * metal::mix(0.92, 0.6, metal::smoothstep(16.2, 17.6, zoom_1));
    c = i.color * (0.78 + (0.3 * nz));
    if (i.kind > 0.5) {
        local_3 = i.kind < 2.5;
    } else {
        local_3 = false;
    }
    bool _e97 = local_3;
    if (_e97) {
        float tie = metal::max(metal::smoothstep(0.62, 0.8, t), metal::smoothstep(0.38, 0.2, t) * grown);
        float much = metal::smoothstep(12.6, 13.8, zoom_1);
        float two = metal::smoothstep(14.8, 15.8, zoom_1);
        float across = metal::abs(metal::abs(d_1) - 0.51);
        float bed = metal::mix(1.0, metal::smoothstep(0.36 + aa, 0.36, across), two);
        float rail = (metal::smoothstep(0.05 + aa, 0.05, metal::abs(across - 0.2)) * two) * metal::smoothstep(3.0, 7.0, i.half_width);
        metal::float3 _e135 = c;
        metal::float3 _e136 = c;
        c = metal::mix(_e135, (i.kind > 1.5) ? cream : (_e136 * 0.62), (((bed * tie) * much) * ((i.kind > 1.5) ? 0.8 : 0.75)) * ((i.kind > 1.5) ? metal::mix(metal::smoothstep(0.95, 0.6, d_1), 1.0, two) : 1.0));
        metal::float3 _e164 = c;
        c = metal::mix(_e164, metal::float3(0.25, 0.22, 0.21), rail * 0.8);
    }
    metal::float3 _e172 = c;
    return fs_mainOutput { metal::float4(_e172 * alpha, alpha) * _e13 };
}
