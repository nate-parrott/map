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
struct VIn {
    metal::float4 p;
    metal::float4 n;
    metal::float4 mid;
    metal::float4 up;
    metal::float4 front;
    metal::float4 title;
};
struct VOut {
    metal::float4 pos;
    metal::float3 world;
    metal::float3 normal;
    metal::float4 p;
    metal::float4 title;
    metal::float2 state;
    char _pad6[8];
};
constant metal::float2 CELL = metal::float2(0.5, 0.25);
constant metal::float2 SPREAD = metal::float2(1.1, 0.55);
constant metal::float2 TIP = metal::float2(0.949, 0.315);
constant float TITLE_AT = -0.02;
constant float FLAT = 0.62;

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
    metal::float4 p_4 [[attribute(0)]];
    metal::float4 n [[attribute(1)]];
    metal::float4 mid [[attribute(2)]];
    metal::float4 up [[attribute(3)]];
    metal::float4 front [[attribute(4)]];
    metal::float4 title [[attribute(5)]];
};
struct vs_mainOutput {
    metal::float4 pos [[position]];
    metal::float3 world [[user(loc0), center_perspective]];
    metal::float3 normal [[user(loc1), center_perspective]];
    metal::float4 p [[user(loc2), center_perspective]];
    metal::float4 title [[user(loc3), center_perspective]];
    metal::float2 state [[user(loc4), center_perspective]];
};
vertex vs_mainOutput vs_main(
  vs_mainInput varyings [[stage_in]]
, constant Frame& frame [[buffer(8)]]
) {
    const VIn v = { varyings.p_4, varyings.n, varyings.mid, varyings.up, varyings.front, varyings.title };
    VOut o = {};
    metal::float3 right = metal::cross(v.up.xyz, v.front.xyz);
    o.world = v.mid.xyz + ((((right * v.p.x) + (v.up.xyz * v.p.y)) + (v.front.xyz * v.p.z)) * v.mid.w);
    o.normal = ((right * v.n.x) + (v.up.xyz * v.n.y)) + (v.front.xyz * v.n.z);
    metal::float4x4 _e48 = frame.view_proj;
    metal::float3 _e50 = o.world;
    o.pos = _e48 * metal::float4(_e50, 1.0);
    o.p = v.p;
    o.title = v.title;
    o.state = metal::float2(v.up.w, v.front.w);
    VOut _e64 = o;
    const auto _tmp = _e64;
    return vs_mainOutput { _tmp.pos, _tmp.world, _tmp.normal, _tmp.p, _tmp.title, _tmp.state };
}


struct fs_mainInput {
    metal::float3 world [[user(loc0), center_perspective]];
    metal::float3 normal [[user(loc1), center_perspective]];
    metal::float4 p_4 [[user(loc2), center_perspective]];
    metal::float4 title [[user(loc3), center_perspective]];
    metal::float2 state [[user(loc4), center_perspective]];
};
struct fs_mainOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment fs_mainOutput fs_main(
  fs_mainInput varyings_1 [[stage_in]]
, metal::float4 pos [[position]]
, constant Frame& frame [[buffer(8)]]
, metal::texture2d<float, metal::access::sample> title_tex [[texture(0)]]
, metal::sampler title_smp [[sampler(0)]]
) {
    const VOut i = { pos, varyings_1.world, varyings_1.normal, varyings_1.p_4, varyings_1.title, varyings_1.state };
    metal::float3 base = {};
    metal::float3 c = {};
    metal::float2 lean = {};
    metal::float3 n = metal::normalize(i.normal);
    metal::float4 _e5 = frame.eye;
    metal::float3 v_1 = metal::normalize(_e5.xyz - i.world);
    metal::float4 _e12 = frame.sun_dir;
    metal::float3 l = _e12.xyz;
    float night = frame.env.y;
    metal::float3 vx = metal::normalize(metal::float3(-(v_1.y), v_1.x, 0.0) + metal::float3(0.00001, 0.0, 0.0));
    metal::float3 vy = metal::cross(v_1, vx);
    float nv = metal::clamp(metal::dot(n, v_1), 0.0, 1.0);
    metal::float2 round = metal::float2(metal::atan2(i.p.x, metal::max(i.p.z, 0.0001)), (metal::asin(metal::clamp(i.p.y, -1.0, 1.0)) - -0.020001333) - 0.32045665);
    metal::float2 level = metal::float2(i.p.x, ((i.p.y * 0.949) - (i.p.z * 0.315)) - TITLE_AT);
    metal::float2 at = metal::mix(round, level, FLAT) / SPREAD;
    metal::float2 cell = i.title.xy + (((metal::float2(at.x, -(at.y)) * 0.5) + metal::float2(0.5)) * CELL);
    metal::float4 sheet = title_tex.sample(title_smp, metal::clamp(cell, i.title.xy + metal::float2(0.002), (i.title.xy + CELL) - metal::float2(0.002)), metal::bias(-0.6));
    float channel = metal::floor(i.title.z + 0.5);
    float ink = (channel < 0.5) ? sheet.x : ((channel < 1.5) ? sheet.y : ((channel < 2.5) ? sheet.z : sheet.w));
    float title = ((ink * i.title.w) * metal::step(metal::max(metal::abs(at.x), metal::abs(at.y)), 1.0)) * metal::step(0.0, i.p.z);
    float neck = metal::clamp(i.p.w, 0.0, 1.0);
    metal::float3 red = metal::mix(metal::float3(0.77, 0.052, 0.035), metal::float3(1.0, 0.42, 0.03), i.state.y);
    float thick = metal::pow(1.0 - nv, 1.7);
    base = red * metal::mix(metal::float3(1.0), metal::float3(0.5, 0.26, 0.34), metal::max(metal::min(thick * 1.25, 1.0), neck * 0.75));
    metal::float3 _e171 = base;
    base = metal::mix(_e171, metal::float3(1.0, 0.92, 0.76), title);
    float nl = metal::dot(n, l);
    float key = metal::pow(metal::clamp((nl + 0.6) / 1.6, 0.0, 1.0), 1.9) * 1.04;
    float through = metal::pow(metal::clamp((metal::dot(-(n), l) * 0.5) + 0.62, 0.0, 1.0), 2.0) * (1.0 - (0.6 * neck));
    metal::float4 _e207 = frame.bounce_color;
    metal::float4 _e211 = frame.sky_color;
    metal::float3 sky = metal::mix(_e207.xyz, _e211.xyz, (n.z * 0.5) + 0.5);
    float under = metal::mix(0.62, 1.0, metal::smoothstep(-0.9, 0.5, metal::dot(n, vy)));
    metal::float3 _e226 = base;
    metal::float4 _e229 = frame.sun_color;
    c = _e226 * ((_e229.xyz * (metal::float3(key) + ((through * 0.3) * metal::float3(1.0, 0.55, 0.4)))) + (sky * under));
    metal::float3 _e245 = c;
    metal::float3 _e246 = base;
    float _e250 = frame.signs.x;
    metal::float4 _e257 = frame.street;
    c = _e245 + ((_e246 * (metal::float3(_e250 * metal::mix(0.75, 2.2, title)) + ((_e257.xyz * 1.2) * metal::smoothstep(0.7, -0.9, n.z)))) * night);
    metal::float3 h = metal::normalize(l + v_1);
    lean = metal::float2(metal::dot(h, vx), metal::dot(h, vy));
    metal::float2 _e277 = lean;
    metal::float2 _e278 = lean;
    lean = _e277 * metal::min(1.0, 0.5 / metal::max(metal::length(_e278), 0.001));
    metal::float2 _e287 = lean;
    if (metal::length(_e287) < 0.3) {
        lean = metal::float2(-0.34, 0.36);
    }
    metal::float2 s = metal::float2(metal::dot(n, vx), metal::dot(n, vy));
    metal::float2 _e297 = lean;
    metal::float2 q_1 = s - _e297;
    metal::float2 _e299 = lean;
    metal::float2 along = metal::normalize(_e299 + metal::float2(0.0001, 0.0));
    metal::float2 w_1 = metal::float2(metal::dot(q_1, along), metal::dot(q_1, metal::float2(-(along.y), along.x)));
    metal::float2 e = metal::abs(metal::float2(w_1.x + ((w_1.y * w_1.y) * 0.9), w_1.y)) - metal::float2(0.035, 0.15);
    float far = metal::length(metal::max(e, metal::float2(0.0))) + metal::min(metal::max(e.x, e.y), 0.0);
    metal::float4 _e338 = frame.sun_color;
    float bright = (metal::max(metal::dot(_e338.xyz, metal::float3(0.3, 0.6, 0.1)), 0.0) * 0.5) + 0.1;
    metal::float3 _e351 = c;
    c = _e351 + ((((metal::float3(1.0, 0.9, 0.84) * bright) * (1.0 - neck)) * (1.0 - (0.8 * title))) * ((0.34 * metal::smoothstep(0.13, -0.05, far)) + (0.17 * metal::exp(-(metal::dot(q_1, q_1)) * 6.0))));
    metal::float2 _e380 = lean;
    metal::float2 r = s + (_e380 * 1.45);
    metal::float3 _e384 = c;
    c = _e384 + ((((metal::float3(1.0, 0.8, 0.7) * bright) * (1.0 - neck)) * 0.1) * metal::exp(-(metal::dot(r, r)) * 22.0));
    metal::float3 film = metal::float3(0.5) + (0.5 * metal::cos(6.2832 * (((metal::float3(0.0, 0.3, 0.62) + metal::float3(1.7 * nv)) + metal::float3(0.35 * s.y)) - metal::float3(0.2 * s.x))));
    float turn = metal::atan2(s.y, s.x);
    float patchy = 0.12 + (0.88 * metal::smoothstep(-0.5, 0.9, (0.7 * metal::sin((turn * 2.0) + 0.9)) + (0.45 * metal::sin((turn * 3.0) - 1.7))));
    metal::float3 _e453 = c;
    c = _e453 + (((((((film * patchy) * metal::float3(0.5, 0.8, 0.95)) * metal::smoothstep(0.9, 0.35, nv)) * metal::smoothstep(0.0, 0.3, nv)) * (1.0 - neck)) * (1.0 - title)) * metal::mix(0.1, 0.045, night));
    metal::float3 _e479 = c;
    metal::float4 _e482 = frame.sky_color;
    c = _e479 + ((_e482.xyz * metal::pow(1.0 - nv, 4.0)) * 0.12);
    metal::float3 _e492 = c;
    metal::float3 _e493 = c;
    metal::float3 _e500 = c;
    c = (_e492 * (metal::float3(1.0) + (_e493 * 0.1))) / (metal::float3(1.0) + (_e500 * 0.42));
    metal::float3 _e507 = c;
    c = metal::pow(metal::max(_e507, metal::float3(0.0)), metal::float3(0.45454547)) * 1.06;
    metal::float3 _e516 = c;
    metal::float3 _e523 = c;
    float _e527 = frame.near.w;
    c = metal::max(metal::mix(metal::float3(metal::dot(_e516, metal::float3(0.3, 0.59, 0.11))), _e523, _e527), metal::float3(0.0));
    metal::float3 _e532 = c;
    float grey = metal::dot(_e532, metal::float3(0.3, 0.59, 0.11));
    metal::float3 _e538 = c;
    float _e553 = frame.sky.w;
    c = metal::mix(_e538, metal::float3(grey) * metal::mix(metal::float3(0.92, 0.93, 0.98), metal::float3(0.75, 0.8, 0.95), night), _e553 * 0.55);
    metal::float3 _e557 = c;
    c = metal::mix(_e557, metal::float3(1.0, 0.945, 0.835) * metal::mix(1.0, 0.93, night), title * 0.72);
    float solid = metal::max(metal::max(metal::mix(metal::mix(0.88, 0.92, night), 0.99, metal::min(thick * 1.3, 1.0)), neck), title) * i.state.x;
    metal::float3 _e583 = c;
    return fs_mainOutput { metal::float4(metal::min(_e583, metal::float3(1.0)), 1.0) * solid };
}
