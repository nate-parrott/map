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
    float half_width;
    char _pad3[4];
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
    float half_width [[attribute(2)]];
    metal::float4 color [[attribute(3)]];
};
struct vs_mainOutput {
    metal::float4 pos [[position]];
    metal::float2 at [[user(loc0), center_perspective]];
    float half_width [[user(loc1), center_perspective]];
    metal::float4 color [[user(loc2), center_perspective]];
};
vertex vs_mainOutput vs_main(
  vs_mainInput varyings [[stage_in]]
, constant Frame& frame [[buffer(8)]]
) {
    const auto pos = varyings.pos;
    const auto at = varyings.at;
    const auto half_width = varyings.half_width;
    const auto color = varyings.color;
    VOut o = {};
    float _e10 = frame.viewport.x;
    float _e20 = frame.viewport.y;
    o.pos = metal::float4(((pos.x / _e10) * 2.0) - 1.0, 1.0 - ((pos.y / _e20) * 2.0), 0.0, 1.0);
    o.at = at;
    o.half_width = half_width;
    o.color = color;
    VOut _e32 = o;
    const auto _tmp = _e32;
    return vs_mainOutput { _tmp.pos, _tmp.at, _tmp.half_width, _tmp.color };
}


struct fs_mainInput {
    metal::float2 at_1 [[user(loc0), center_perspective]];
    float half_width_1 [[user(loc1), center_perspective]];
    metal::float4 color_1 [[user(loc2), center_perspective]];
};
struct fs_mainOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment fs_mainOutput fs_main(
  fs_mainInput varyings_1 [[stage_in]]
, metal::float4 pos_1 [[position]]
, constant Frame& frame [[buffer(8)]]
) {
    const VOut i = { pos_1, varyings_1.at_1, varyings_1.half_width_1, {}, varyings_1.color_1 };
    float _e4 = frame.params.z;
    float soft = 0.5 / _e4;
    float line = metal::clamp(((i.half_width + soft) - metal::abs(i.at.x)) / (2.0 * soft), 0.0, 1.0);
    float shade = metal::pow(metal::clamp(1.0 - metal::dot(i.at, i.at), 0.0, 1.0), 1.5);
    float round = metal::mix(0.8, 1.12, metal::clamp(1.0 - (metal::abs(i.at.x) / metal::max(i.half_width + soft, 0.001)), 0.0, 1.0));
    float edge = 0.42 * metal::clamp((((i.half_width + 0.7) + soft) - metal::abs(i.at.x)) / (2.0 * soft), 0.0, 1.0);
    float on = (i.half_width > 0.0) ? (edge + (line * (1.0 - edge))) : shade;
    float _e80 = frame.env.y;
    metal::float3 c = (i.color.xyz * ((i.half_width > 0.0) ? round : 1.0)) * metal::mix(1.0, 0.78, _e80);
    if (i.half_width > 0.0) {
        return fs_mainOutput { (metal::float4(metal::mix(metal::float3(0.3, 0.14, 0.12), metal::min(c, metal::float3(1.0)), line / metal::max(on, 0.001)), 1.0) * on) * i.color.w };
    }
    return fs_mainOutput { (metal::float4(c, 1.0) * on) * i.color.w };
}
