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
    float cross;
    float along;
    float strength;
    char _pad4[4];
    metal::float3 color;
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
    bool local = {};
    bool local_1 = {};
    bool local_2 = {};
    float code = draw.misc.w;
    if (code <= 0.0) {
        return true;
    }
    float row = metal::floor(code / 16384.0);
    float col = metal::floor((code - (row * 16384.0)) / 128.0);
    metal::float2 q = (p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - metal::float2(col, row);
    if (q.x >= 0.0) {
        local = q.y >= 0.0;
    } else {
        local = false;
    }
    bool _e35 = local;
    if (_e35) {
        local_1 = q.x < 1.0;
    } else {
        local_1 = false;
    }
    bool _e42 = local_1;
    if (_e42) {
        local_2 = q.y < 1.0;
    } else {
        local_2 = false;
    }
    bool _e49 = local_2;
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
    float cross [[user(loc0), center_perspective]];
    float along [[user(loc1), center_perspective]];
    float strength [[user(loc2), center_perspective]];
    metal::float3 color [[user(loc3), center_perspective]];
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
    metal::float2 w = {};
    float width = draw.size.x;
    float glow = draw.misc.z;
    float hw = (width * (0.5 + (misc.z * 0.35))) + ((glow * width) * (0.6 + (misc.z * 1.3)));
    metal::float2 _e28 = tile_to_world(pos, draw);
    w = _e28 + ((metal::float2(slot.x, -(slot.y)) * width) * 1.02);
    metal::float2 _e38 = w;
    w = _e38 + (metal::float2(ext.x, -(ext.y)) * hw);
    metal::float4x4 _e48 = frame.view_proj;
    metal::float2 _e49 = w;
    o.pos = _e48 * metal::float4(_e49, 0.0, 1.0);
    o.cross = misc.x;
    float _e61 = draw.origin.z;
    o.along = misc.y * _e61;
    o.strength = misc.z;
    o.color = color.xyz;
    VOut _e67 = o;
    const auto _tmp = _e67;
    return vs_mainOutput { _tmp.pos, _tmp.cross, _tmp.along, _tmp.strength, _tmp.color };
}


struct fs_mainInput {
    float cross [[user(loc0), center_perspective]];
    float along [[user(loc1), center_perspective]];
    float strength [[user(loc2), center_perspective]];
    metal::float3 color_1 [[user(loc3), center_perspective]];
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
    const VOut i = { pos_1, varyings_1.cross, varyings_1.along, varyings_1.strength, {}, varyings_1.color_1 };
    metal::float3 c = {};
    float _e4 = frame.tide.y;
    float share = 1.0 - _e4;
    float d_1 = metal::abs(i.cross);
    float _e12 = draw.misc.z;
    if (_e12 > 0.5) {
        float a = (((1.0 - d_1) * (1.0 - d_1)) * i.strength) * 0.55;
        return fs_mainOutput { (metal::float4(i.color * a, a * 0.75) * metal::smoothstep(0.3, 0.6, i.strength)) * share };
    }
    float aa = metal::fwidth(d_1);
    float alpha = (1.0 - metal::smoothstep(1.0 - aa, 1.0, d_1)) * metal::mix(0.34, 1.0, i.strength);
    float nz = metal::sqrt(metal::max(0.0, 1.0 - (d_1 * d_1)));
    c = metal::mix((i.color * 0.7) + metal::float3(0.16), (i.color * 1.12) + metal::float3(0.06), i.strength) * (0.75 + (0.3 * nz));
    float _e77 = frame.env.x;
    float wave = metal::fract((i.along - (_e77 * 46.0)) / 92.0);
    metal::float3 _e84 = c;
    c = _e84 + ((((metal::float3(0.55) * metal::smoothstep(0.8, 0.97, wave)) * metal::smoothstep(1.0, 0.985, wave)) * metal::smoothstep(0.75, 0.3, d_1)) * i.strength);
    metal::float3 _e102 = c;
    return fs_mainOutput { metal::float4(_e102 * alpha, alpha) * share };
}
