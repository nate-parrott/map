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
    metal::float3 world;
    metal::float3 normal;
    metal::float4 about;
    metal::float2 ground;
    char _pad5[8];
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

float height_at(
    metal::float2 p_4,
    constant Frame& frame,
    metal::texture2d<float, metal::access::sample> elevation_tex,
    metal::sampler elevation_sampler
) {
    float _e4 = frame.grain_b.w;
    if (_e4 == 0.0) {
        return 0.0;
    }
    float _e11 = frame.eye.w;
    float _e15 = frame.sun_color.w;
    float _e20 = frame.sky_color.w;
    metal::float2 uv = metal::float2(_e11, _e15) + ((p_4 * _e20) * metal::float2(1.0, -1.3333334));
    metal::float4 _e30 = elevation_tex.sample(elevation_sampler, uv, metal::level(0.0));
    metal::float2 rg = _e30.xy;
    float metres = metal::dot(rg, metal::float2(16320.0, 63.75));
    float _e39 = frame.bounce_color.w;
    float _e44 = frame.grain_b.w;
    float dz = (metres - _e39) * _e44;
    float _e49 = frame.viewport.y;
    float cap = _e49 * 0.145;
    return cap * metal::tanh(dz / cap);
}

float hash(
    float p_5
) {
    return metal::fract(metal::sin(p_5 * 127.1) * 43758.547);
}

metal::float2 gleam(
    float at,
    float across,
    float apart,
    constant Frame& frame
) {
    float t = frame.env.x;
    float d_1 = metal::abs(metal::fract(((at / apart) + (across * 0.05)) - (t * 0.085)) - 0.5) * 2.0;
    return metal::float2(metal::pow(1.0 - d_1, 3.0), 1.0 - metal::smoothstep(0.15, 0.9, d_1 + (0.12 * metal::sin(((at / apart) * 17.0) + (t * 0.21)))));
}

float glints(
    float at_1,
    float across_1,
    float wide,
    float ppm,
    constant Frame& frame
) {
    float long_ = metal::exp2(metal::ceil(metal::log2(15.0 / metal::max(ppm, 0.00001))));
    float id = metal::floor(at_1 / long_);
    float _e13 = hash(id);
    float _e16 = hash(id + 31.7);
    float _e19 = hash(id + 77.1);
    metal::float3 h = metal::float3(_e13, _e16, _e19);
    metal::float2 p_6 = metal::float2((((metal::fract(at_1 / long_) - 0.2) - (0.6 * h.x)) * long_) * ppm, (across_1 - ((h.y - 0.5) * 1.1)) * wide);
    float _e42 = frame.env.x;
    float on = metal::pow(0.5 + (0.5 * metal::sin((_e42 * (0.35 + (0.4 * h.z))) + (h.z * 41.0))), 3.5);
    float star = (metal::exp(-(metal::dot(p_6, p_6)) * 0.8) + (0.7 * metal::exp((-(metal::abs(p_6.x)) * 0.55) - (metal::abs(p_6.y) * 2.6)))) + (0.7 * metal::exp((-(metal::abs(p_6.y)) * 0.55) - (metal::abs(p_6.x) * 2.6)));
    return (metal::min(star, 1.0) * on) * metal::smoothstep(2.0, 4.0, wide);
}

struct vs_mainInput {
    metal::float2 pos [[attribute(0)]];
    metal::float3 ext [[attribute(1)]];
    metal::float3 normal [[attribute(2)]];
    metal::float4 about [[attribute(3)]];
};
struct vs_mainOutput {
    metal::float4 pos [[position]];
    metal::float3 world [[user(loc0), center_perspective]];
    metal::float3 normal [[user(loc1), center_perspective]];
    metal::float4 about [[user(loc2), center_perspective]];
    metal::float2 ground [[user(loc3), center_perspective]];
};
vertex vs_mainOutput vs_main(
  vs_mainInput varyings [[stage_in]]
, constant Frame& frame [[buffer(8)]]
, constant Draw& draw [[buffer(9)]]
, metal::texture2d<float, metal::access::sample> elevation_tex [[texture(3)]]
, metal::sampler elevation_sampler [[sampler(3)]]
) {
    const auto pos = varyings.pos;
    const auto ext = varyings.ext;
    const auto normal = varyings.normal;
    const auto about = varyings.about;
    VOut o = {};
    metal::float3 w = {};
    metal::float2 _e5 = tile_to_world(pos, draw);
    float _e6 = height_at(_e5, frame, elevation_tex, elevation_sampler);
    w = metal::float3(_e5, _e6);
    float _e12 = draw.misc.x;
    if (_e12 == 2.0) {
        metal::float3 _e15 = w;
        float _e20 = draw.misc.y;
        w = _e15 + metal::float3(ext.xy * _e20, 0.3);
        metal::float3 _e25 = w;
        metal::float4 _e28 = frame.sun_dir;
        float _e33 = frame.sun_dir.z;
        float _e43 = draw.size.x;
        float _e50 = frame.env.y;
        w = _e25 - (((metal::float3(_e28.xy / metal::float2(metal::max(_e33, 0.3)), 0.0) * _e43) * 0.9) * (1.0 - _e50));
    } else {
        metal::float3 _e55 = w;
        float _e59 = draw.size.x;
        w = _e55 + (ext * _e59);
    }
    metal::float3 _e63 = w;
    o.world = _e63;
    o.ground = _e5;
    o.normal = normal;
    o.about = about;
    metal::float4x4 _e70 = frame.view_proj;
    metal::float3 _e71 = w;
    o.pos = _e70 * metal::float4(_e71, 1.0);
    VOut _e75 = o;
    const auto _tmp = _e75;
    return vs_mainOutput { _tmp.pos, _tmp.world, _tmp.normal, _tmp.about, _tmp.ground };
}


struct fs_mainInput {
    metal::float3 world [[user(loc0), center_perspective]];
    metal::float3 normal_1 [[user(loc1), center_perspective]];
    metal::float4 about_1 [[user(loc2), center_perspective]];
    metal::float2 ground [[user(loc3), center_perspective]];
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
    const VOut i = { pos_1, varyings_1.world, varyings_1.normal_1, varyings_1.about_1, varyings_1.ground };
    metal::float3 c = {};
    float a = {};
    float night = frame.env.y;
    float _e8 = draw.origin.w;
    float _e10 = ground_share(i.ground, frame);
    float there = _e8 * _e10;
    float strong = metal::min(i.about.y, 1.0);
    float lit = metal::max(i.about.y - 1.0, 0.0);
    float train = metal::step(1.5, i.about.z);
    float station = metal::step(0.5, i.about.z) - train;
    float line = (1.0 - station) - train;
    float across_2 = metal::abs(i.about.w);
    float _e44 = draw.size.y;
    metal::float2 _e45 = gleam(i.about.x, i.about.w, _e44, frame);
    float _e53 = draw.size.y;
    metal::float2 _e56 = gleam(i.about.x, i.about.w, _e53 * 2.0, frame);
    float _e60 = draw.size.z;
    metal::float2 g = metal::mix(_e45, _e56, _e60);
    float breath = metal::mix(1.0, metal::mix(0.22, 1.0, g.y), line);
    float _e71 = draw.misc.x;
    if (_e71 == 2.0) {
        float fall = 1.0 - across_2;
        float soft = (fall * fall) * (3.0 - (2.0 * fall));
        metal::float4 day = metal::float4(metal::float3(0.86, 0.16, 0.24), 1.0) * ((0.2 + (0.14 * g.x)) * soft);
        metal::float4 dark = metal::float4(((metal::float3(0.95, 0.1, 0.19) * (0.3 + (0.26 * g.x))) * soft) * soft, 0.05 * soft);
        return fs_mainOutput { metal::mix(day, dark, night) * ((there * strong) * metal::mix(0.45, 1.0, breath)) };
    }
    metal::float3 n = metal::normalize(i.normal);
    metal::float4 _e121 = frame.eye;
    metal::float3 v = metal::normalize(_e121.xyz - i.world);
    metal::float4 _e128 = frame.sun_dir;
    metal::float3 sun = _e128.xyz;
    float turn = 1.0 - metal::abs(metal::dot(n, v));
    float _e137 = draw.size.x;
    float thin = 1.0 - metal::smoothstep(1.2, 3.0, _e137);
    float rim = metal::mix(metal::max(metal::pow(turn, 2.5), metal::smoothstep(0.62, 1.0, across_2)), 0.6, thin * line);
    metal::float3 half_ = metal::normalize(sun + v);
    float shine = metal::pow(metal::max(metal::dot(n, half_), 0.0), 60.0);
    float sheen = metal::pow(metal::max(metal::dot(n, half_), 0.0), 9.0);
    metal::float3 deep = metal::mix(metal::float3(0.64, 0.01, 0.11), metal::float3(0.8, 0.04, 0.16), night);
    metal::float3 clear = metal::mix(metal::float3(0.97, 0.16, 0.27), metal::float3(0.95, 0.1, 0.2), night);
    metal::float3 pale = metal::mix(metal::float3(1.0, 0.84, 0.82), metal::float3(1.0, 0.66, 0.66), night);
    c = metal::mix(clear, deep, rim);
    a = metal::mix(0.17, 0.66, rim);
    float _e197 = a;
    a = metal::mix(_e197, 0.34 + (0.42 * rim), station);
    metal::float3 _e203 = c;
    c = metal::mix(_e203, metal::mix(metal::float3(1.0, 0.6, 0.58), deep, rim * 0.75), train);
    float _e212 = a;
    a = metal::mix(_e212, 0.7 + (0.2 * rim), train);
    metal::float3 _e218 = c;
    c = metal::mix(_e218, metal::float3(1.0, 0.74, 0.72), (0.75 * metal::smoothstep(0.8, 0.97, turn)) * (1.0 - line));
    float pane = (train * metal::smoothstep(0.1, 0.2, n.z)) * (1.0 - metal::smoothstep(0.52, 0.62, n.z));
    metal::float3 _e244 = c;
    c = metal::mix(_e244, metal::mix(metal::float3(1.0, 0.86, 0.82), metal::float3(1.0, 0.76, 0.56), night), 0.7 * pane);
    float _e257 = a;
    a = _e257 * breath;
    float streak = (line * (1.0 - thin)) * (1.0 - metal::smoothstep(0.04, 0.15, metal::abs((i.about.w * metal::sign((metal::dot(n.xy, sun.xy) * i.about.w) + 0.000001)) - 0.5)));
    float light = metal::clamp((((0.62 * streak) * breath) + (((0.16 * sheen) + (0.6 * shine)) * breath)) + (g.x * ((0.55 - (0.2 * station)) - (0.35 * train))), 0.0, 1.0);
    metal::float3 _e306 = c;
    c = metal::mix(_e306, pale, light);
    float _e308 = a;
    float _e309 = a;
    a = metal::max(_e308, metal::mix(_e309, 0.8, light));
    float _e320 = draw.size.x;
    float _e324 = draw.misc.z;
    float _e325 = glints(i.about.x, i.about.w, _e320, _e324, frame);
    float spark = (_e325 * line) * metal::mix(0.4, 1.0, breath);
    metal::float3 _e331 = c;
    c = metal::mix(_e331, metal::float3(1.0, 0.95, 0.93), spark);
    float _e337 = a;
    a = metal::max(_e337, 0.95 * spark);
    metal::float3 _e341 = c;
    c = _e341 + (metal::float3(0.14, 0.12, 0.12) * lit);
    float _e348 = a;
    a = (metal::min(_e348 + (0.1 * lit), 0.97) * there) * strong;
    float _e359 = draw.misc.x;
    if (_e359 == 1.0) {
        float _e362 = a;
        float _e366 = frame.params.x;
        a = _e362 * (metal::mix(0.3, 0.1, metal::smoothstep(14.6, 16.0, _e366)) * (1.0 - spark));
    }
    metal::float3 _e377 = c;
    float _e381 = a;
    float _e383 = a;
    return fs_mainOutput { metal::float4(metal::min(_e377, metal::float3(1.0)) * _e381, _e383 * (1.0 - (0.28 * line))) };
}
