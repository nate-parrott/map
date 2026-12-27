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
    float across;
    float along;
    metal::float2 world;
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
    metal::float2 slot [[attribute(1)]];
    metal::float2 ext [[attribute(2)]];
    metal::float3 misc [[attribute(3)]];
    metal::float4 color [[attribute(4)]];
};
struct vs_mainOutput {
    metal::float4 pos [[position]];
    float across [[user(loc0), center_perspective]];
    float along [[user(loc1), center_perspective]];
    metal::float2 world [[user(loc2), center_perspective]];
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
    float _e9 = draw.size.x;
    float hw = _e9 + 3.0;
    metal::float2 _e12 = tile_to_world(pos, draw);
    metal::float2 w_1 = _e12 + (metal::float2(ext.x, -(ext.y)) * hw);
    metal::float4x4 _e22 = frame.view_proj;
    o.pos = _e22 * metal::float4(w_1, 0.0, 1.0);
    o.across = misc.x * hw;
    float _e35 = draw.size.z;
    o.along = misc.y * _e35;
    o.world = w_1;
    VOut _e38 = o;
    const auto _tmp = _e38;
    return vs_mainOutput { _tmp.pos, _tmp.across, _tmp.along, _tmp.world };
}


struct fs_mainInput {
    float across [[user(loc0), center_perspective]];
    float along [[user(loc1), center_perspective]];
    metal::float2 world [[user(loc2), center_perspective]];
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
    const VOut i = { pos_1, varyings_1.across, varyings_1.along, varyings_1.world };
    float gap = draw.size.y;
    float whole = metal::rint(i.along);
    float between = metal::floor(i.along) + 0.5;
    float _e14 = draw.size.x;
    float _e18 = draw.size.w;
    float young = _e14 * metal::smoothstep(0.45, 0.95, _e18);
    float d0_ = metal::length(metal::float2((i.along - whole) * gap, i.across));
    float d1_ = metal::length(metal::float2((i.along - between) * gap, i.across));
    float _e39 = draw.size.x;
    bool second = (d1_ - young) < (d0_ - _e39);
    float d_1 = second ? d1_ : d0_;
    float _e46 = draw.size.x;
    float r = second ? young : _e46;
    float at = second ? between : whole;
    float rim = r + (1.7 * metal::min(1.0, r));
    float _e64 = ground_share(i.world, frame);
    float alpha = ((1.0 - metal::smoothstep(rim - 0.55, rim + 0.55, d_1)) * metal::step(0.3, r)) * _e64;
    float _e69 = draw.misc.x;
    float _e73 = draw.size.z;
    float come = metal::step(at, (_e69 * _e73) + 0.01);
    metal::float3 face = metal::mix(metal::float3(1.0, 0.965, 0.87), metal::float3(0.83, 0.3, 0.22), come);
    metal::float3 edge = metal::mix(metal::float3(0.36, 0.24, 0.18), metal::float3(0.4, 0.12, 0.09), come);
    metal::float3 c = metal::mix(edge, face * (0.9 + (0.14 * metal::sqrt(metal::max(0.0, 1.0 - metal::min(1.0, (d_1 * d_1) / metal::max(r * r, 0.01)))))), 1.0 - metal::smoothstep(r - 0.55, r + 0.55, d_1));
    return fs_mainOutput { metal::float4(c * alpha, alpha) };
}
