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
    metal::float4 foot;
    metal::float4 up;
    metal::float4 front;
    metal::float4 title;
    metal::float4 cloth;
};
struct VOut {
    metal::float4 pos;
    metal::float3 world;
    metal::float3 normal;
    metal::float3 at;
    metal::float4 title;
    metal::float3 state;
    metal::float3 across;
    metal::float3 along;
};
constant float HALF = 2.15;
constant float NOTCH = 1.05;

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
    metal::float2 q_1 = (p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - metal::float2(col, row);
    if (q_1.x >= 0.0) {
        local = q_1.y >= 0.0;
    } else {
        local = false;
    }
    bool _e35 = local;
    if (_e35) {
        local_1 = q_1.x < 1.0;
    } else {
        local_1 = false;
    }
    bool _e42 = local_1;
    if (_e42) {
        local_2 = q_1.y < 1.0;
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

float edge_at(
    metal::float2 p_4,
    float long_
) {
    metal::float2 b = (metal::abs(p_4 - metal::float2(long_ * 0.5, 0.0)) - metal::float2(long_ * 0.5, HALF)) + metal::float2(0.42);
    float box = (metal::length(metal::max(b, metal::float2(0.0))) + metal::min(metal::max(b.x, b.y), 0.0)) - 0.42;
    float cut = ((p_4.x - long_) + (NOTCH * (1.0 - (metal::sqrt((p_4.y * p_4.y) + 0.05) / HALF)))) * 0.9;
    float k = metal::clamp(0.5 + ((0.5 * (box - cut)) / 0.35), 0.0, 1.0);
    return metal::mix(cut, box, k) + ((0.35 * k) * (1.0 - k));
}

struct vs_mainInput {
    metal::float4 p_5 [[attribute(0)]];
    metal::float4 n_2 [[attribute(1)]];
    metal::float4 foot [[attribute(2)]];
    metal::float4 up [[attribute(3)]];
    metal::float4 front [[attribute(4)]];
    metal::float4 title [[attribute(5)]];
    metal::float4 cloth [[attribute(6)]];
};
struct vs_mainOutput {
    metal::float4 pos [[position]];
    metal::float3 world [[user(loc0), center_perspective]];
    metal::float3 normal [[user(loc1), center_perspective]];
    metal::float3 at [[user(loc2), center_perspective]];
    metal::float4 title [[user(loc3), center_perspective]];
    metal::float3 state [[user(loc4), center_perspective]];
    metal::float3 across [[user(loc5), center_perspective]];
    metal::float3 along [[user(loc6), center_perspective]];
};
vertex vs_mainOutput vs_main(
  vs_mainInput varyings [[stage_in]]
, constant Frame& frame [[buffer(8)]]
) {
    const VIn v = { varyings.p_5, varyings.n_2, varyings.foot, varyings.up, varyings.front, varyings.title, varyings.cloth };
    VOut o = {};
    metal::float3 q = {};
    metal::float3 n = {};
    metal::float3 across = {};
    metal::float3 along = {};
    metal::float3 up = v.up.xyz;
    metal::float3 front = v.front.xyz;
    metal::float3 right = metal::cross(up, front);
    q = v.p.xyz;
    n = v.n.xyz;
    across = right;
    along = up;
    o.at = metal::float3(v.p.xy, v.p.w);
    if (v.p.w > 3.5) {
        float long_1 = v.cloth.x * v.cloth.y;
        float s = v.p.x * long_1;
        float _e41 = frame.sky.z;
        float free = metal::smoothstep(0.0, 0.55, v.p.x) * (0.75 + (0.35 * metal::clamp(_e41, 0.0, 1.0)));
        float _e55 = frame.env.x;
        float wave = ((s * 0.86) - (_e55 * 2.3)) + v.cloth.z;
        float slope = (0.46 * free) * metal::cos(wave);
        q = metal::float3(s, ((v.cloth.w + (v.p.y * HALF)) + ((free * 0.2) * metal::sin(wave + 0.5))) - ((0.22 * v.p.x) * v.p.x), (free * 0.54) * metal::sin(wave));
        n = metal::normalize(metal::float3(-(slope), 0.0, 1.0));
        across = metal::normalize(right + (front * slope));
        if (v.p.w < 4.5) {
            metal::float3 _e105 = q;
            q = _e105 + metal::float3(0.02, -0.3, -0.25);
        }
        o.at = metal::float3(v.p.x * v.cloth.x, v.p.y * HALF, v.p.w);
    }
    if (v.p.w < 0.5) {
        metal::float3 _e131 = q;
        o.world = v.foot.xyz + ((metal::float3(_e131.xy, 0.0) * 2.3) * v.foot.w);
    } else {
        float _e145 = q.x;
        float _e148 = q.y;
        float _e152 = q.z;
        o.world = v.foot.xyz + ((((right * _e145) + (up * _e148)) + (front * _e152)) * v.foot.w);
    }
    float _e161 = n.x;
    float _e164 = n.y;
    float _e168 = n.z;
    o.normal = ((right * _e161) + (up * _e164)) + (front * _e168);
    metal::float4x4 _e174 = frame.view_proj;
    metal::float3 _e176 = o.world;
    o.pos = _e174 * metal::float4(_e176, 1.0);
    o.title = v.title;
    o.state = metal::float3(v.up.w, v.front.w, v.cloth.x);
    metal::float3 _e191 = across;
    o.across = _e191;
    metal::float3 _e193 = along;
    o.along = _e193;
    VOut _e194 = o;
    const auto _tmp = _e194;
    return vs_mainOutput { _tmp.pos, _tmp.world, _tmp.normal, _tmp.at, _tmp.title, _tmp.state, _tmp.across, _tmp.along };
}


struct fs_mainInput {
    metal::float3 world [[user(loc0), center_perspective]];
    metal::float3 normal [[user(loc1), center_perspective]];
    metal::float3 at [[user(loc2), center_perspective]];
    metal::float4 title [[user(loc3), center_perspective]];
    metal::float3 state [[user(loc4), center_perspective]];
    metal::float3 across_1 [[user(loc5), center_perspective]];
    metal::float3 along_1 [[user(loc6), center_perspective]];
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
    const VOut i = { pos, varyings_1.world, varyings_1.normal, varyings_1.at, varyings_1.title, varyings_1.state, varyings_1.across_1, varyings_1.along_1 };
    metal::float3 n_1 = {};
    float cover = 1.0;
    float ink = 0.0;
    metal::float3 base = metal::float3(0.86, 0.7, 0.48);
    metal::float3 c = {};
    float part = i.at.z;
    float long_2 = i.state.z;
    metal::float2 p_5 = i.at.xy;
    float _e7 = edge_at(p_5, long_2);
    float _e8 = metal::fwidth(_e7);
    float soft = metal::max(_e8, 0.0001);
    metal::float2 em = metal::float2((p_5.x - 0.85) / metal::max(i.title.w, 0.001), (-(p_5.y) / 4.3) + 0.5);
    metal::float2 cell = metal::float2(em.x * i.title.z, i.title.x + (metal::clamp(em.y, 0.01, 0.99) * 0.25));
    metal::float4 sheet = title_tex.sample(title_smp, cell, metal::bias(-0.6));
    if (part < 0.5) {
        float shade = (metal::pow(metal::clamp(1.0 - metal::dot(p_5, p_5), 0.0, 1.0), 1.4) * 0.5) * i.state.x;
        return fs_mainOutput { metal::float4(metal::float3(0.1, 0.07, 0.09) * shade, shade) };
    }
    bool cloth = part > 3.5;
    bool near = part > 4.5;
    metal::float4 _e71 = frame.eye;
    metal::float3 v_1 = metal::normalize(_e71.xyz - i.world);
    metal::float4 _e78 = frame.sun_dir;
    metal::float3 l = _e78.xyz;
    float night = frame.env.y;
    n_1 = metal::normalize(i.normal);
    if (part < 1.5) {
        base = metal::float3(0.6, 0.36, 0.2);
    }
    if (part > 2.5) {
        base = metal::float3(0.92, 0.56, 0.12);
    }
    if (cloth) {
        cover = metal::clamp(0.5 - (_e7 / soft), 0.0, 1.0);
        float _e118 = edge_at(p_5 + metal::float2(0.04, 0.0), long_2);
        float _e123 = edge_at(p_5 + metal::float2(0.0, 0.04), long_2);
        metal::float2 g = metal::float2(_e118 - _e7, _e123 - _e7) / metal::float2(0.04);
        float turn = metal::smoothstep(-0.5, 0.0, _e7);
        metal::float3 _e131 = n_1;
        n_1 = metal::normalize(_e131 + ((((i.across * g.x) + (i.along * g.y)) * turn) * 1.1));
        metal::float3 _e144 = n_1;
        n_1 = metal::normalize((_e144 + ((i.across * 0.05) * metal::sin((p_5.x * 2.1) + (1.7 * metal::sin(p_5.y * 1.3))))) + ((i.along * 0.05) * metal::sin((p_5.y * 2.6) + (1.3 * metal::sin(p_5.x * 1.1)))));
        base = metal::mix(metal::float3(0.016, 0.215, 0.235), metal::float3(1.0, 0.42, 0.03), metal::smoothstep(0.5, 1.0, i.state.y)) * (1.0 + ((2.6 * i.state.y) * metal::step(i.state.y, 0.5)));
        if (near) {
            float channel = metal::floor(i.title.y + 0.5);
            ink = (((channel < 0.5) ? sheet.x : ((channel < 1.5) ? sheet.y : ((channel < 2.5) ? sheet.z : sheet.w))) * metal::step(0.0, em.x)) * metal::step(em.x, 1.0);
            metal::float3 _e230 = base;
            float _e235 = ink;
            base = metal::mix(_e230, metal::float3(1.0, 0.92, 0.76), _e235);
        } else {
            metal::float3 _e237 = base;
            base = _e237 * 0.42;
        }
    }
    metal::float3 _e240 = n_1;
    float key = metal::pow(metal::clamp((metal::dot(_e240, l) + 0.35) / 1.35, 0.0, 1.0), 1.3) * 1.05;
    metal::float4 _e255 = frame.bounce_color;
    metal::float4 _e259 = frame.sky_color;
    float _e262 = n_1.z;
    metal::float3 sky = metal::mix(_e255.xyz, _e259.xyz, (_e262 * 0.5) + 0.5);
    metal::float3 _e268 = base;
    metal::float4 _e271 = frame.sun_color;
    c = _e268 * ((_e271.xyz * key) + sky);
    metal::float3 _e277 = c;
    metal::float3 _e278 = base;
    float _e282 = frame.signs.x;
    float _e283 = ink;
    metal::float4 _e290 = frame.street;
    float _e295 = n_1.z;
    c = _e277 + ((_e278 * (metal::float3(_e282 * metal::mix(0.75, 2.2, _e283)) + ((_e290.xyz * 1.2) * metal::smoothstep(0.7, -0.9, _e295)))) * night);
    metal::float3 h = metal::normalize(l + v_1);
    metal::float3 _e307 = c;
    metal::float4 _e310 = frame.sun_color;
    metal::float3 _e314 = n_1;
    float _e321 = ink;
    c = _e307 + (((_e310.xyz * 0.045) * metal::pow(metal::max(metal::dot(_e314, h), 0.0), 9.0)) * (1.0 - _e321));
    metal::float3 _e326 = c;
    metal::float3 _e327 = c;
    metal::float3 _e334 = c;
    c = (_e326 * (metal::float3(1.0) + (_e327 * 0.1))) / (metal::float3(1.0) + (_e334 * 0.42));
    metal::float3 _e341 = c;
    c = metal::pow(metal::max(_e341, metal::float3(0.0)), metal::float3(0.45454547)) * 1.06;
    metal::float3 _e350 = c;
    metal::float3 _e357 = c;
    float _e361 = frame.near.w;
    c = metal::max(metal::mix(metal::float3(metal::dot(_e350, metal::float3(0.3, 0.59, 0.11))), _e357, _e361), metal::float3(0.0));
    metal::float3 _e366 = c;
    float grey = metal::dot(_e366, metal::float3(0.3, 0.59, 0.11));
    metal::float3 _e372 = c;
    float _e387 = frame.sky.w;
    c = metal::mix(_e372, metal::float3(grey) * metal::mix(metal::float3(0.92, 0.93, 0.98), metal::float3(0.75, 0.8, 0.95), night), _e387 * 0.55);
    metal::float3 _e391 = c;
    float _e400 = ink;
    c = metal::mix(_e391, metal::float3(1.0, 0.945, 0.835) * metal::mix(1.0, 0.93, night), _e400 * 0.72);
    metal::float3 _e404 = c;
    float _e410 = cover;
    return fs_mainOutput { (metal::float4(metal::min(_e404, metal::float3(1.0)), 1.0) * _e410) * i.state.x };
}
