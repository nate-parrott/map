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
    float t;
    char _pad2[4];
    metal::float2 normal;
    uint mode;
    char _pad4[4];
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
    metal::int2 pos [[attribute(0)]];
    metal::float4 norm [[attribute(1)]];
    metal::uint4 kind [[attribute(2)]];
};
struct vs_mainOutput {
    metal::float4 pos [[position]];
    float t [[user(loc0), center_perspective]];
    metal::float2 normal [[user(loc1), center_perspective]];
    uint mode [[user(loc2), flat]];
    metal::float2 world [[user(loc3), center_perspective]];
};
vertex vs_mainOutput vs_main(
  vs_mainInput varyings [[stage_in]]
, constant Frame& frame [[buffer(8)]]
, constant Draw& draw [[buffer(9)]]
) {
    const auto pos = varyings.pos;
    const auto norm = varyings.norm;
    const auto kind = varyings.kind;
    VOut o = {};
    metal::float2 w = {};
    metal::float2 _e8 = tile_to_world(static_cast<metal::float2>(pos) / metal::float2(8192.0), draw);
    w = _e8;
    metal::float2 n = metal::float2(norm.x, -(norm.y)) * 2.0;
    float _e19 = frame.params.x;
    float z = metal::smoothstep(11.0, 16.0, _e19);
    float _e28 = frame.fill_color.inner[kind.x].w;
    float bevel = _e28 * metal::mix(0.55, 1.5, z);
    float width = (kind.y == 1u) ? metal::mix(6.0, 26.0, z) : bevel;
    metal::float2 _e40 = w;
    w = _e40 + (((n * norm.z) * width) * norm.w);
    metal::float4x4 _e50 = frame.view_proj;
    metal::float2 _e51 = w;
    o.pos = _e50 * metal::float4(_e51, 0.0, 1.0);
    o.t = norm.z;
    metal::float2 _e59 = w;
    o.world = _e59;
    o.normal = metal::normalize(n + metal::float2(0.00001));
    o.mode = kind.y;
    VOut _e67 = o;
    const auto _tmp = _e67;
    return vs_mainOutput { _tmp.pos, _tmp.t, _tmp.normal, _tmp.mode, _tmp.world };
}


struct fs_mainInput {
    float t [[user(loc0), center_perspective]];
    metal::float2 normal [[user(loc1), center_perspective]];
    uint mode [[user(loc2), flat]];
    metal::float2 world [[user(loc3), center_perspective]];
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
    const VOut i = { pos_1, varyings_1.t, {}, varyings_1.normal, varyings_1.mode, {}, varyings_1.world };
    bool local = {};
    metal::float3 c = {};
    float a = {};
    float _e2 = ground_share(i.world, frame);
    if (!((_e2 <= 0.0))) {
        bool _e9 = world_in_part(i.world, draw);
        local = !(_e9);
    } else {
        local = true;
    }
    bool _e12 = local;
    if (_e12) {
        metal::discard_fragment();
    }
    if (i.mode == 1u) {
        float shallow = ((1.0 - i.t) * (1.0 - i.t)) * 0.55;
        float ph = (i.world.x * 0.021) - (i.world.y * 0.017);
        float _e37 = frame.env.x;
        float _e49 = frame.env.x;
        float at = (0.46 + (0.16 * metal::sin((_e37 * 0.9) + ph))) + (0.05 * metal::sin((_e49 * 1.7) - (ph * 2.3)));
        float _e72 = frame.env.x;
        float foam = (metal::smoothstep(0.05, 0.0, metal::abs(i.t - at) - 0.02) * 0.4) * (0.6 + (0.4 * metal::cos((_e72 * 0.9) + ph)));
        float shade = metal::smoothstep(0.22, 0.0, i.t) * 0.38;
        c = metal::float3(0.66, 0.92, 0.9) * shallow;
        a = shallow;
        metal::float3 _e95 = c;
        c = (_e95 * (1.0 - foam)) + (metal::float3(0.97, 1.0, 0.98) * foam);
        float _e105 = a;
        float _e106 = a;
        a = _e105 + (foam * (1.0 - _e106));
        metal::float3 _e111 = c;
        c = (_e111 * (1.0 - shade)) + (metal::float3(0.1, 0.28, 0.36) * shade);
        float _e121 = a;
        float _e122 = a;
        a = _e121 + (shade * (1.0 - _e122));
        metal::float3 _e127 = c;
        float _e131 = frame.env.y;
        float _e136 = a;
        return fs_mainOutput { metal::float4(_e127 * metal::mix(1.0, 0.42, _e131), _e136) * _e2 };
    }
    float roll = 1.0 - i.t;
    metal::float4 _e146 = frame.sun_dir;
    float lit = metal::dot(-(i.normal), metal::normalize(_e146.xy));
    float hi = (metal::max(lit, 0.0) * roll) * 0.55;
    float lo = (metal::max(-(lit), 0.0) * roll) * 0.34;
    float rim = metal::smoothstep(0.3, 0.0, i.t) * 0.12;
    float a_1 = (hi + lo) + rim;
    metal::float3 c_1 = (metal::float3(1.0, 0.98, 0.88) * hi) + (metal::float3(0.3, 0.22, 0.2) * (lo + rim));
    float _e184 = frame.env.y;
    return fs_mainOutput { metal::float4(c_1 * metal::mix(1.0, 0.45, _e184), a_1) * _e2 };
}
