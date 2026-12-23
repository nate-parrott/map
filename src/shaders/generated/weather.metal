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
    metal::float2 px;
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
    metal::float2 q_2 = (p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - metal::float2(col, row);
    if (q_2.x >= 0.0) {
        local = q_2.y >= 0.0;
    } else {
        local = false;
    }
    bool _e35 = local;
    if (_e35) {
        local_1 = q_2.x < 1.0;
    } else {
        local_1 = false;
    }
    bool _e42 = local_1;
    if (_e42) {
        local_2 = q_2.y < 1.0;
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

float rnd(
    metal::float2 p_4
) {
    return metal::fract(metal::sin(metal::dot(p_4, metal::float2(127.1, 311.7))) * 43758.547);
}

float rain(
    metal::float2 px,
    metal::float2 size,
    float speed,
    float seed,
    constant Frame& frame
) {
    metal::float2 q = {};
    metal::float2 slant = metal::float2(px.x + (px.y * 0.16), px.y);
    q = slant / size;
    float _e14 = q.x;
    float col_1 = metal::floor(_e14);
    float _e17 = q.y;
    float _e21 = frame.env.x;
    float _e24 = rnd(metal::float2(col_1, seed));
    float _e33 = rnd(metal::float2(col_1, seed + 3.0));
    q.y = _e17 - (((_e21 * speed) * (0.8 + (_e24 * 0.5))) + (_e33 * 9.0));
    float _e39 = q.y;
    metal::float2 cell = metal::float2(col_1, metal::floor(_e39));
    float _e44 = rnd(cell + metal::float2(seed));
    float _e48 = frame.fall.x;
    if (_e44 > (0.55 * _e48)) {
        return 0.0;
    }
    metal::float2 _e53 = q;
    float _e59 = rnd(cell + metal::float2(seed * 2.0));
    metal::float2 f = metal::fract(_e53) - metal::float2(0.2 + (0.6 * _e59), 0.0);
    return (metal::smoothstep(1.1 / size.x, 0.0, metal::abs(f.x)) * metal::smoothstep(0.0, 0.25, f.y)) * metal::smoothstep(0.62, 0.35, f.y);
}

float flakes(
    metal::float2 px_1,
    float size_1,
    float speed_1,
    float seed_1,
    constant Frame& frame
) {
    metal::float2 q_1 = {};
    float t = frame.env.x;
    float _e25 = frame.sky.z;
    q_1 = (px_1 / metal::float2(size_1)) + metal::float2((metal::sin(((t * 0.4) + seed_1) + (px_1.y * 0.004)) * 0.5) - ((t * 0.12) * _e25), -(t) * speed_1);
    metal::float2 _e33 = q_1;
    metal::float2 cell_1 = metal::floor(_e33);
    float _e37 = rnd(cell_1 + metal::float2(seed_1));
    float _e41 = frame.fall.y;
    if (_e37 > (0.6 * _e41)) {
        return 0.0;
    }
    float _e51 = rnd((cell_1 + metal::float2(seed_1)) + metal::float2(1.7));
    float _e57 = rnd((cell_1 + metal::float2(seed_1)) + metal::float2(5.1));
    metal::float2 o_1 = (metal::float2(_e51, _e57) * 0.6) + metal::float2(0.2);
    float _e69 = rnd((cell_1 + metal::float2(seed_1)) + metal::float2(9.0));
    float r = metal::min(0.05 + (0.06 * _e69), 3.4 / size_1);
    metal::float2 _e79 = q_1;
    return metal::smoothstep(r, r * 0.35, metal::length(metal::fract(_e79) - o_1));
}

struct vs_mainInput {
};
struct vs_mainOutput {
    metal::float4 pos [[position]];
    metal::float2 px [[user(loc0), center_perspective]];
};
vertex vs_mainOutput vs_main(
  uint id [[vertex_id]]
, constant Frame& frame [[buffer(8)]]
) {
    VOut o = {};
    metal::float2 c_1 = metal::float2(static_cast<float>((id << 1u) & 2u), static_cast<float>(id & 2u));
    o.pos = metal::float4((c_1 * 2.0) - metal::float2(1.0), 0.0, 1.0);
    metal::float4 _e28 = frame.viewport;
    o.px = metal::float2(c_1.x, 1.0 - c_1.y) * _e28.xy;
    VOut _e31 = o;
    const auto _tmp = _e31;
    return vs_mainOutput { _tmp.pos, _tmp.px };
}


struct fs_mainInput {
    metal::float2 px_2 [[user(loc0), center_perspective]];
};
struct fs_mainOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment fs_mainOutput fs_main(
  fs_mainInput varyings_1 [[stage_in]]
, metal::float4 pos [[position]]
, constant Frame& frame [[buffer(8)]]
, metal::texture2d<float, metal::access::sample> grain_tex [[texture(2)]]
, metal::sampler grain_smp [[sampler(2)]]
) {
    const VOut i = { pos, varyings_1.px_2 };
    metal::float3 c = metal::float3(0.0);
    float a = 0.0;
    float night = frame.env.y;
    float _e13 = frame.sky.y;
    if (_e13 > 0.01) {
        float t_1 = frame.env.x;
        metal::float4 _e33 = grain_tex.sample(grain_smp, (i.px / metal::float2(900.0)) + metal::float2(t_1 * 0.006, t_1 * 0.002), metal::level(1.0));
        metal::float4 _e47 = grain_tex.sample(grain_smp, (i.px / metal::float2(520.0)) - metal::float2(t_1 * 0.009, 0.0), metal::level(1.0));
        float m = _e33.x + _e47.x;
        float _e55 = frame.viewport.y;
        float up = 1.0 - (i.px.y / _e55);
        float _e62 = frame.sky.y;
        a = _e62 * metal::clamp((0.18 + ((m - 0.8) * 1.1)) + (up * 0.35), 0.0, 0.82);
        float _e85 = a;
        c = metal::mix(metal::float3(0.9, 0.91, 0.92), metal::float3(0.2, 0.23, 0.31), night) * _e85;
    }
    float _e90 = frame.fall.x;
    if (_e90 > 0.01) {
        float _e99 = rain(i.px, metal::float2(13.0, 120.0), 6.5, 1.0, frame);
        float _e108 = rain(i.px, metal::float2(19.0, 170.0), 5.8, 7.0, frame);
        float _e118 = rain(i.px, metal::float2(29.0, 250.0), 5.0, 13.0, frame);
        float r_1 = ((_e99 * 0.36) + (_e108 * 0.44)) + (_e118 * 0.5);
        metal::float3 rc = metal::mix(metal::float3(0.88, 0.94, 1.0), metal::float3(0.55, 0.64, 0.8), night);
        metal::float3 _e131 = c;
        c = (_e131 * (1.0 - r_1)) + (rc * r_1);
        float _e137 = a;
        float _e138 = a;
        a = _e137 + (r_1 * (1.0 - _e138));
    }
    float _e146 = frame.fall.y;
    if (_e146 > 0.01) {
        float _e153 = flakes(i.px, 34.0, 1.3, 2.0, frame);
        float _e160 = flakes(i.px, 58.0, 1.0, 11.0, frame);
        float _e168 = flakes(i.px, 96.0, 0.75, 23.0, frame);
        float s = metal::max(metal::max(_e153 * 0.8, _e160 * 0.9), _e168);
        metal::float3 _e170 = c;
        c = (_e170 * (1.0 - s)) + (metal::mix(metal::float3(1.0), metal::float3(0.78, 0.83, 0.95), night) * s);
        float _e183 = a;
        float _e184 = a;
        a = _e183 + (s * (1.0 - _e184));
    }
    metal::float3 _e189 = c;
    float _e190 = a;
    return fs_mainOutput { metal::float4(_e189, _e190) };
}
