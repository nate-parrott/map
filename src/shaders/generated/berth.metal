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
    metal::float2 at;
    metal::float2 size;
    metal::float4 color;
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
    metal::float2 w,
    constant Draw& draw
) {
    float _e5 = draw.origin.x;
    float _e10 = draw.origin.y;
    float _e17 = draw.origin.z;
    bool _e20 = in_part(metal::float2(w.x - _e5, _e10 - w.y) / metal::float2(_e17), draw);
    return _e20;
}

struct vs_mainInput {
    metal::float2 pos [[attribute(0)]];
    metal::float2 at [[attribute(1)]];
    metal::float2 size [[attribute(2)]];
    metal::float4 color [[attribute(3)]];
};
struct vs_mainOutput {
    metal::float4 pos [[position]];
    metal::float2 at [[user(loc0), center_perspective]];
    metal::float2 size [[user(loc1), flat]];
    metal::float4 color [[user(loc2), flat]];
};
vertex vs_mainOutput vs_main(
  vs_mainInput varyings [[stage_in]]
, constant Frame& frame [[buffer(8)]]
) {
    const auto pos = varyings.pos;
    const auto at = varyings.at;
    const auto size = varyings.size;
    const auto color = varyings.color;
    VOut o = {};
    metal::float4x4 _e8 = frame.view_proj;
    o.pos = _e8 * metal::float4(pos, 0.0, 1.0);
    o.at = at;
    o.size = size;
    o.color = color;
    VOut _e16 = o;
    const auto _tmp = _e16;
    return vs_mainOutput { _tmp.pos, _tmp.at, _tmp.size, _tmp.color };
}


struct fs_mainInput {
    metal::float2 at_1 [[user(loc0), center_perspective]];
    metal::float2 size_1 [[user(loc1), flat]];
    metal::float4 color_1 [[user(loc2), flat]];
};
struct fs_mainOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment fs_mainOutput fs_main(
  fs_mainInput varyings_1 [[stage_in]]
, metal::float4 pos_1 [[position]]
, constant Frame& frame [[buffer(8)]]
) {
    const VOut i = { pos_1, varyings_1.at_1, varyings_1.size_1, varyings_1.color_1 };
    float r = i.size.y;
    float d_1 = metal::length(metal::float2(i.at.x, i.at.y - metal::clamp(i.at.y, r, metal::max(r, i.size.x - r)))) - r;
    float _e18 = metal::fwidth(d_1);
    float aa = metal::max(_e18, 0.001);
    float rim = 0.5 + (0.16 * r);
    float cover = 1.0 - metal::smoothstep(-(aa), 0.0, d_1);
    float core = 1.0 - metal::smoothstep(-(aa), 0.0, d_1 + rim);
    float night = frame.env.y;
    metal::float3 edge = metal::mix(metal::float3(1.0, 0.97, 0.9), (i.color.xyz * 0.6) + metal::float3(0.35), night);
    metal::float3 dark = metal::mix(metal::float3(0.13, 0.09, 0.08), i.color.xyz * 0.16, 0.45);
    metal::float3 c = metal::mix(edge, dark, core);
    float a = metal::mix(core * 0.8, cover, i.color.w);
    float _e73 = frame.tide.y;
    return fs_mainOutput { metal::float4(c * a, a) * (1.0 - _e73) };
}
