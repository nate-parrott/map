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
    char _pad2[8];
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
};
struct vs_mainOutput {
    metal::float4 pos [[position]];
    metal::float2 uv [[user(loc0), center_perspective]];
};
vertex vs_mainOutput vs_main(
  uint id [[vertex_id]]
, constant Draw& draw [[buffer(9)]]
) {
    VOut o = {};
    metal::float2 c = metal::float2(static_cast<float>((id << 1u) & 2u), static_cast<float>(id & 2u));
    o.pos = metal::float4((c * 2.0) - metal::float2(1.0), 0.0, 1.0);
    float _e29 = draw.misc.w;
    o.uv = metal::float2(c.x, metal::mix(c.y, 1.0 - c.y, _e29));
    VOut _e32 = o;
    const auto _tmp = _e32;
    return vs_mainOutput { _tmp.pos, _tmp.uv };
}


struct fs_mainInput {
    metal::float2 uv [[user(loc0), center_perspective]];
};
struct fs_mainOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment fs_mainOutput fs_main(
  fs_mainInput varyings_1 [[stage_in]]
, metal::float4 pos [[position]]
, constant Draw& draw [[buffer(9)]]
, metal::texture2d<float, metal::access::sample> src_tex [[texture(0)]]
, metal::sampler src_smp [[sampler(0)]]
) {
    const VOut i = { pos, varyings_1.uv };
    metal::float4 s = {};
    metal::float4 _e3 = draw.misc;
    metal::float2 d_1 = _e3.xy;
    metal::float4 _e9 = src_tex.sample(src_smp, i.uv, metal::level(0.0));
    s = _e9 * 0.1964825;
    metal::float4 _e13 = s;
    metal::float4 _e21 = src_tex.sample(src_smp, i.uv + (d_1 * 1.411765), metal::level(0.0));
    metal::float4 _e29 = src_tex.sample(src_smp, i.uv - (d_1 * 1.411765), metal::level(0.0));
    s = _e13 + ((_e21 + _e29) * 0.2969069);
    metal::float4 _e34 = s;
    metal::float4 _e42 = src_tex.sample(src_smp, i.uv + (d_1 * 3.294118), metal::level(0.0));
    metal::float4 _e50 = src_tex.sample(src_smp, i.uv - (d_1 * 3.294118), metal::level(0.0));
    s = _e34 + ((_e42 + _e50) * 0.0944703);
    metal::float4 _e55 = s;
    metal::float4 _e63 = src_tex.sample(src_smp, i.uv + (d_1 * 5.176471), metal::level(0.0));
    metal::float4 _e71 = src_tex.sample(src_smp, i.uv - (d_1 * 5.176471), metal::level(0.0));
    s = _e55 + ((_e63 + _e71) * 0.0103814);
    metal::float4 _e76 = s;
    return fs_mainOutput { _e76 };
}
