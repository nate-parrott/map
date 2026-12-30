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
    metal::float2 corner;
    char _pad1[8];
    metal::float4 place;
    metal::float4 state;
    metal::float4 tint;
    metal::float4 clay;
    metal::float4 dash;
};
struct VOut {
    metal::float4 pos;
    metal::float2 at;
    char _pad2[8];
    metal::float4 place;
    metal::float4 state;
    metal::float4 tint;
    metal::float4 dash;
    metal::float4 clay;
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
    metal::float2 w,
    constant Draw& draw
) {
    float _e5 = draw.origin.x;
    float _e10 = draw.origin.y;
    float _e17 = draw.origin.z;
    bool _e20 = in_part(metal::float2(w.x - _e5, _e10 - w.y) / metal::float2(_e17), draw);
    return _e20;
}

float rbox(
    metal::float2 p_4,
    metal::float2 half_,
    float r
) {
    metal::float2 b_1 = (metal::abs(p_4) - half_) + metal::float2(r);
    return (metal::length(metal::max(b_1, metal::float2(0.0))) + metal::min(metal::max(b_1.x, b_1.y), 0.0)) - r;
}

float smax(
    float a,
    float b,
    float k
) {
    float h = metal::max(k - metal::abs(a - b), 0.0) / k;
    return metal::max(a, b) + (((h * h) * k) * 0.25);
}

float glass(
    metal::float2 p_5,
    metal::float2 half_1,
    float s,
    metal::float4 dash
) {
    float wide = dash.w;
    float near = metal::smoothstep(0.35, 0.95, s);
    float side = metal::mix(half_1.x * 0.2, metal::mix(8.0, 11.0, wide) * s, near);
    float top = metal::mix(half_1.y * 0.34, metal::mix(11.0, 9.0, wide) * s, near);
    float sill = metal::mix(half_1.y * 0.86, dash.z * s, near);
    float r_1 = metal::mix(60.0, 120.0, wide) * s;
    float x = p_5.x / half_1.x;
    metal::float2 q_1 = metal::float2(p_5.x, p_5.y + ((((x * x) * metal::mix(8.0, 9.0, wide)) * s) * metal::step(0.0, p_5.y)));
    float _e71 = rbox(q_1 - metal::float2(0.0, (sill - top) * 0.5), metal::float2(half_1.x - side, half_1.y - ((sill + top) * 0.5)), metal::min(r_1, metal::min(half_1.x, half_1.y) * 0.7));
    float _e84 = rbox(p_5 + metal::float2(0.0, half_1.y), (metal::float2(dash.x, dash.y) * s) * near, (30.0 * s) * near);
    float _e88 = smax(_e71, -(_e84), 44.0 * s);
    return _e88;
}

metal::float2 strut(
    metal::float2 p_6,
    metal::float2 half_2
) {
    metal::float2 a_1 = metal::float2(half_2.x * 0.66, half_2.y);
    metal::float2 b_2 = metal::float2(half_2.x * 0.93, -(half_2.y));
    metal::float2 q_2 = metal::float2(metal::abs(p_6.x), p_6.y);
    metal::float2 d_1 = metal::normalize(b_2 - a_1);
    float bow = ((16.0 * (1.0 - ((q_2.y / half_2.y) * (q_2.y / half_2.y)))) * half_2.y) / 400.0;
    float off = (((q_2.x - a_1.x) * d_1.y) - ((q_2.y - a_1.y) * d_1.x)) + bow;
    return metal::float2(off, metal::sign(p_6.x));
}

metal::float3 lit(
    metal::float3 base_1,
    metal::float3 n_1,
    float shine,
    float inside,
    constant Frame& frame
) {
    metal::float3 c_1 = {};
    metal::float3 l = metal::float3(-0.4583529, 0.65763676, 0.59785163);
    float key = metal::pow(metal::clamp((metal::dot(n_1, l) + 0.3) / 1.3, 0.0, 1.0), 1.25);
    metal::float4 _e20 = frame.bounce_color;
    metal::float4 _e24 = frame.sky_color;
    metal::float3 sky = metal::mix(_e20.xyz, _e24.xyz, (n_1.y * 0.5) + 0.5);
    float night = frame.env.y;
    metal::float4 _e38 = frame.sun_color;
    c_1 = base_1 * (((_e38.xyz * key) * 0.72) + (sky * 0.8));
    metal::float3 _e48 = c_1;
    c_1 = _e48 + ((((base_1 * metal::float3(1.0, 0.66, 0.36)) * (0.5 + (0.35 * metal::max(-(n_1.y), 0.0)))) * night) * inside);
    metal::float3 h_1 = metal::normalize(l + metal::float3(0.0, 0.0, 1.0));
    metal::float3 _e72 = c_1;
    metal::float4 _e75 = frame.sun_color;
    c_1 = _e72 + ((_e75.xyz * shine) * metal::pow(metal::max(metal::dot(n_1, h_1), 0.0), 14.0));
    metal::float3 _e85 = c_1;
    metal::float3 _e86 = c_1;
    metal::float3 _e93 = c_1;
    c_1 = (_e85 * (metal::float3(1.0) + (_e86 * 0.1))) / (metal::float3(1.0) + (_e93 * 0.42));
    metal::float3 _e100 = c_1;
    c_1 = metal::pow(metal::max(_e100, metal::float3(0.0)), metal::float3(0.45454547)) * 1.06;
    metal::float3 _e109 = c_1;
    return metal::min(_e109, metal::float3(1.0));
}

metal::float4 over(
    metal::float4 c_2,
    metal::float4 under
) {
    return c_2 + (under * (1.0 - c_2.w));
}

struct vs_mainInput {
    metal::float2 corner [[attribute(0)]];
    metal::float4 place [[attribute(1)]];
    metal::float4 state [[attribute(2)]];
    metal::float4 tint [[attribute(3)]];
    metal::float4 clay [[attribute(5)]];
    metal::float4 dash_1 [[attribute(4)]];
};
struct vs_mainOutput {
    metal::float4 pos [[position]];
    metal::float2 at [[user(loc0), center_perspective]];
    metal::float4 place [[user(loc1), flat]];
    metal::float4 state [[user(loc2), flat]];
    metal::float4 tint [[user(loc3), flat]];
    metal::float4 dash [[user(loc4), flat]];
    metal::float4 clay [[user(loc5), flat]];
};
vertex vs_mainOutput vs_main(
  vs_mainInput varyings [[stage_in]]
, constant Frame& frame [[buffer(8)]]
) {
    const VIn v = { varyings.corner, {}, varyings.place, varyings.state, varyings.tint, varyings.clay, varyings.dash_1 };
    VOut o = {};
    o.pos = metal::float4(v.corner, 0.0, 1.0);
    metal::float4 _e22 = frame.viewport;
    metal::float2 q_3 = (metal::float2((v.corner.x * 0.5) + 0.5, 0.5 - (v.corner.y * 0.5)) * _e22.xy) - v.place.xy;
    float c_3 = metal::cos(v.state.y);
    float s_1 = metal::sin(v.state.y);
    o.at = metal::float2((q_3.x * c_3) + (q_3.y * s_1), (q_3.x * s_1) - (q_3.y * c_3));
    o.place = v.place;
    o.state = v.state;
    o.tint = v.tint;
    o.dash = v.dash;
    o.clay = v.clay;
    VOut _e56 = o;
    const auto _tmp = _e56;
    return vs_mainOutput { _tmp.pos, _tmp.at, _tmp.place, _tmp.state, _tmp.tint, _tmp.dash, _tmp.clay };
}


struct fs_mainInput {
    metal::float2 at [[user(loc0), center_perspective]];
    metal::float4 place [[user(loc1), flat]];
    metal::float4 state [[user(loc2), flat]];
    metal::float4 tint [[user(loc3), flat]];
    metal::float4 dash_1 [[user(loc4), flat]];
    metal::float4 clay [[user(loc5), flat]];
};
struct fs_mainOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment fs_mainOutput fs_main(
  fs_mainInput varyings_1 [[stage_in]]
, metal::float4 pos [[position]]
, constant Frame& frame [[buffer(8)]]
) {
    const VOut i = { pos, varyings_1.at, {}, varyings_1.place, varyings_1.state, varyings_1.tint, varyings_1.dash_1, varyings_1.clay };
    metal::float4 out = metal::float4(0.0);
    bool local = {};
    metal::float2 g = {};
    metal::float3 n = {};
    metal::float3 base = {};
    metal::float3 c = {};
    metal::float2 p_7 = i.at;
    float s_2 = i.state.x;
    metal::float2 half_3 = metal::mix((metal::float2(1.12, 1.0) * metal::min(i.place.z, i.place.w)) * 0.5, i.place.zw * 0.5, metal::smoothstep(0.42, 0.92, s_2));
    float wide_1 = i.dash.w;
    float shut = i.state.w;
    float _e29 = glass(p_7, half_3 * s_2, s_2, i.dash);
    float _e33 = frame.params.z;
    float e = 1.0 / _e33;
    metal::float3 tint = i.tint.xyz;
    float _e52 = rbox(p_7, (half_3 * s_2) * metal::mix(1.0, 1.5, metal::smoothstep(0.35, 1.0, s_2)), (metal::min(half_3.x, half_3.y) * s_2) * 0.98);
    float whole = metal::clamp(0.5 - (_e52 / e), 0.0, 1.0);
    if (whole <= 0.0) {
        return fs_mainOutput { metal::float4(0.0) };
    }
    if (_e29 < e) {
        float up = metal::clamp(((i.at.y / (half_3.y * s_2)) * 0.5) + 0.5, 0.0, 1.0);
        float gleam = metal::smoothstep(0.1, 0.0, metal::abs(((i.at.x / (half_3.x * s_2)) + 0.36) - (0.22 * up))) * metal::smoothstep(0.35, 0.75, up);
        float _e113 = frame.env.y;
        metal::float3 pane = metal::mix(metal::float3(0.105, 0.145, 0.185), metal::float3(0.3, 0.41, 0.5), ((up * up) * 0.8) + (gleam * 0.5)) * (1.0 - (0.55 * _e113));
        float dark = shut * 0.94;
        metal::float4 glassy = metal::float4(pane * dark, dark);
        metal::float2 hub = metal::float2(i.at.x, ((i.at.y - half_3.y) - (0.2 * half_3.y)) * 3.1);
        float r_2 = metal::length(hub) / ((half_3.x * 1.02) + (half_3.y * 0.18));
        float turn = (metal::atan2(hub.y, hub.x) * 1.5) + (i.tint.w * 9.42478);
        float blade = metal::pow(metal::abs(metal::cos(turn)), 22.0);
        float sweep = (((0.045 + (0.17 * blade)) * metal::smoothstep(1.0, 0.94, r_2)) * metal::smoothstep(0.1, 0.35, r_2)) * s_2;
        out = metal::float4(metal::float3(0.13, 0.11, 0.13) * sweep, sweep);
        float shade = (0.3 * metal::exp(_e29 / (15.0 * s_2))) + (0.1 * metal::exp(_e29 / (70.0 * s_2)));
        metal::float4 _e195 = out;
        metal::float4 _e196 = over(glassy, _e195);
        metal::float4 _e197 = over(metal::float4(metal::float3(0.09, 0.06, 0.08) * shade, shade), _e196);
        out = _e197;
        if (wide_1 > 0.5) {
            local = s_2 > 0.5;
        } else {
            local = false;
        }
        bool _e205 = local;
        if (_e205) {
            metal::float2 _e207 = strut(p_7, half_3 * s_2);
            float w_1 = 4.2 * s_2;
            float shaded = 0.22 * metal::exp(-(metal::max(metal::abs(_e207.x + ((3.0 * s_2) * _e207.y)) - w_1, 0.0)) / (6.0 * s_2));
            metal::float4 _e233 = out;
            metal::float4 _e234 = over(metal::float4(metal::float3(0.09, 0.06, 0.08) * shaded, shaded), _e233);
            out = _e234;
            float on = metal::clamp(0.5 - ((metal::abs(_e207.x) - w_1) / e), 0.0, 1.0);
            if (on > 0.0) {
                float u = metal::clamp(_e207.x / w_1, -1.0, 1.0);
                metal::float3 n_2 = metal::float3(((u * _e207.y) * 0.92) * -1.0, 0.12, metal::sqrt(metal::max(1.0 - ((u * u) * 0.85), 0.05)));
                metal::float3 _e275 = lit(tint, metal::normalize(metal::float3(-(n_2.x), n_2.y, n_2.z)), 0.05, 1.0, frame);
                metal::float4 _e279 = out;
                metal::float4 _e280 = over(metal::float4(_e275, 1.0) * on, _e279);
                out = _e280;
            }
        }
    }
    if (_e29 > -(e)) {
        float _e289 = glass(p_7 + metal::float2(0.75, 0.0), half_3 * s_2, s_2, i.dash);
        float _e296 = glass(p_7 + metal::float2(0.0, 0.75), half_3 * s_2, s_2, i.dash);
        g = metal::normalize(metal::float2(_e289 - _e29, _e296 - _e29) + metal::float2(0.00001));
        float k_1 = _e29 / s_2;
        float _e317 = rbox(p_7 + metal::float2(0.0, half_3.y), metal::float2(i.dash.x, i.dash.y) * s_2, 30.0 * s_2);
        float board = _e317 / s_2;
        float rim = metal::clamp((k_1 - 3.0) / 12.0, 0.0, 1.0);
        float lean = 1.5 * metal::pow(1.0 - rim, 1.6);
        metal::float2 _e332 = g;
        n = metal::float3(-(_e332) * lean, 1.0);
        metal::float3 _e338 = n;
        n = _e338 + metal::float3(0.055 * metal::sin((i.at.x * 0.021) + (1.7 * metal::sin(i.at.y * 0.017))), 0.055 * metal::sin((i.at.y * 0.026) + (1.3 * metal::sin(i.at.x * 0.013))), 0.0);
        metal::float3 _e368 = n;
        n = _e368 + (metal::float3((p_7 / (half_3 * s_2)) * 1.5, 0.0) * shut);
        metal::float3 clay = metal::mix(i.clay.xyz, tint, metal::smoothstep(0.0, 0.5, shut));
        base = clay;
        float on_board = metal::smoothstep(-4.0, -10.0, board) * (1.0 - metal::smoothstep(0.0, 0.2, shut));
        float groove = metal::smoothstep(3.0, 0.4, metal::abs(k_1 - 13.0)) * wide_1;
        metal::float3 _e400 = n;
        metal::float2 _e401 = g;
        n = _e400 + metal::float3((((_e401 * (k_1 - 13.0)) * 0.5) * groove) * on_board, 0.0);
        metal::float3 _e412 = base;
        base = metal::mix(_e412, clay * 0.86, (metal::smoothstep(15.0, 16.5, k_1) * on_board) * wide_1);
        metal::float3 _e421 = base;
        base = metal::mix(_e421, tint, (metal::smoothstep(3.0, 2.0, metal::abs(k_1 - 13.0)) * on_board) * wide_1);
        metal::float3 _e431 = base;
        base = metal::mix(_e431, tint, (metal::smoothstep(1.7, 1.0, metal::abs(k_1 - 5.0)) * (1.0 - wide_1)) * (1.0 - metal::smoothstep(0.0, 0.2, shut)));
        metal::float3 _e448 = base;
        metal::float3 _e449 = n;
        metal::float3 _e456 = lit(_e448, metal::normalize(_e449), 0.05, 1.0 - (0.9 * shut), frame);
        c = _e456;
        float tube = metal::clamp(k_1 / 3.0, 0.0, 1.0);
        metal::float2 _e467 = g;
        metal::float3 _e481 = lit(metal::float3(0.055, 0.045, 0.055), metal::normalize(metal::float3((-(_e467) * (1.0 - (tube * 2.0))) * 1.2, 1.0)), 0.06, 1.0, frame);
        metal::float3 _e482 = c;
        c = metal::mix(_e481, _e482, metal::smoothstep(2.6, 3.4, k_1));
        metal::float3 _e487 = c;
        metal::float4 _e497 = out;
        metal::float4 _e498 = over(metal::float4(_e487, 1.0) * metal::clamp(0.5 + (_e29 / e), 0.0, 1.0), _e497);
        out = _e498;
    }
    metal::float4 _e499 = out;
    return fs_mainOutput { (_e499 * whole) * i.state.z };
}
