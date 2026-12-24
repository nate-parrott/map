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
    bool local_1 = {};
    bool local_2 = {};
    bool local_3 = {};
    float code = draw.misc.w;
    if (code <= 0.0) {
        return true;
    }
    float row = metal::floor(code / 16384.0);
    float col = metal::floor((code - (row * 16384.0)) / 128.0);
    metal::float2 q = (p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - metal::float2(col, row);
    if (q.x >= 0.0) {
        local_1 = q.y >= 0.0;
    } else {
        local_1 = false;
    }
    bool _e35 = local_1;
    if (_e35) {
        local_2 = q.x < 1.0;
    } else {
        local_2 = false;
    }
    bool _e42 = local_2;
    if (_e42) {
        local_3 = q.y < 1.0;
    } else {
        local_3 = false;
    }
    bool _e49 = local_3;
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
    metal::float2 w = {};
    bool stop = misc.z > 3.5;
    float zoom = frame.params.x;
    float _e16 = draw.size.x;
    hw = _e16 * ((misc.z > 1.5) ? 0.42 : 0.5);
    if (misc.z > 0.5) {
        local = !(stop);
    } else {
        local = false;
    }
    bool _e32 = local;
    if (_e32) {
        float _e33 = hw;
        float _e34 = hw;
        float _e38 = draw.size.y;
        hw = metal::mix(_e33, metal::max(_e34, 2.2 * _e38), metal::smoothstep(14.2, 15.4, zoom));
    }
    if (stop) {
        float _e49 = draw.size.x;
        hw = (_e49 * 0.78) * metal::smoothstep(12.2, 13.4, zoom);
    }
    float _e56 = hw;
    float _e59 = hw;
    float over = (_e56 + 0.75) / metal::max(_e59, 0.01);
    metal::float2 _e63 = tile_to_world(pos, draw);
    float _e68 = hw;
    float _e72 = hw;
    w = _e63 + ((metal::float2(ext.x, -(ext.y)) * (_e68 + 0.75)) * ((_e72 < 0.05) ? 0.0 : 1.0));
    metal::float2 _e81 = w;
    float _e89 = draw.size.x;
    w = _e81 + (metal::float2(slot.x, -(slot.y)) * _e89);
    metal::float4x4 _e95 = frame.view_proj;
    metal::float2 _e96 = w;
    o.pos = _e95 * metal::float4(_e96, 0.0, 1.0);
    o.uv = (stop ? ext : metal::float2(misc.x, 0.0)) * over;
    float _e112 = draw.origin.z;
    o.along = misc.y * metal::exp2(metal::floor(metal::log2(_e112 / 7.0)));
    o.kind = misc.z;
    o.color = color.xyz;
    metal::float2 _e124 = w;
    o.world = _e124;
    float _e126 = hw;
    o.half_width = _e126;
    VOut _e127 = o;
    const auto _tmp = _e127;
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
        float tie = metal::max(metal::smoothstep(0.62, 0.8, t), metal::smoothstep(0.38, 0.2, t) * grown);
        float much = metal::smoothstep(12.6, 13.8, zoom_1);
        float two = metal::smoothstep(14.8, 15.8, zoom_1);
        float across = metal::abs(metal::abs(d_1) - 0.51);
        float bed = metal::mix(1.0, metal::smoothstep(0.36 + aa, 0.36, across), two);
        float rail = (metal::smoothstep(0.05 + aa, 0.05, metal::abs(across - 0.2)) * two) * metal::smoothstep(3.0, 7.0, i.half_width);
        metal::float3 _e128 = c;
        metal::float3 _e129 = c;
        c = metal::mix(_e128, (i.kind > 1.5) ? cream : (_e129 * 0.62), (((bed * tie) * much) * ((i.kind > 1.5) ? 0.8 : 0.75)) * ((i.kind > 1.5) ? metal::mix(metal::smoothstep(0.95, 0.6, d_1), 1.0, two) : 1.0));
        metal::float3 _e157 = c;
        c = metal::mix(_e157, metal::float3(0.25, 0.22, 0.21), rail * 0.8);
    }
    metal::float3 _e165 = c;
    return fs_mainOutput { metal::float4(_e165 * alpha, alpha) * _e13 };
}
