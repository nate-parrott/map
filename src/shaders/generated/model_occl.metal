// language: metal2.4
#include <metal_stdlib>
#include <simd/simd.h>

using metal::uint;

struct type_3 {
    metal::float4 inner[32];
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
};
struct Draw {
    metal::float4 origin;
    metal::float4 size;
    metal::float4 misc;
};
struct VIn {
    metal::float4 anchor;
    metal::int4 offset;
    metal::float4 normal;
    metal::float4 color;
    metal::int2 uv;
    char _pad5[8];
    metal::float4 ipos;
    metal::float4 idims;
    metal::float4 itint;
    metal::uint4 iparams;
    metal::float2 iextra;
    char _pad10[8];
};
struct VOut {
    metal::float4 pos;
    metal::float4 color;
};
constant float BUILDING_BASE = 10.0;

metal::float2 tile_to_world(
    metal::float2 p,
    constant Draw& draw
) {
    float _e4 = draw.origin.x;
    float _e9 = draw.origin.z;
    float _e15 = draw.origin.y;
    float _e20 = draw.origin.z;
    return metal::float2(_e4 + (p.x * _e9), _e15 - (p.y * _e20));
}

bool in_part(
    metal::float2 p_1,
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
    metal::float2 q = (p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - metal::float2(col, row);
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

float grow_factor(
    float birth,
    constant Draw& draw
) {
    float _e4 = draw.misc.x;
    float _e9 = draw.misc.y;
    float t = metal::clamp((_e4 - birth) / _e9, 0.0, 1.0);
    float u = 1.0 - t;
    return (1.0 - ((u * u) * u)) + (((0.22 * t) * u) * u);
}

metal::float3 model_whole(
    VIn v_1,
    constant Frame& frame,
    constant Draw& draw
) {
    bool local_3 = {};
    metal::float3 p_2 = {};
    metal::float2 xy = {};
    bool _e3 = in_part(v_1.ipos.xy, draw);
    if (!(_e3)) {
        return metal::float3(0.0);
    }
    metal::float3 safe = metal::max(v_1.idims.xyz, metal::float3(0.001));
    bool late = metal::floor(v_1.iextra.y) == 5.0;
    float _e29 = frame.params.x;
    if (!(late)) {
        local_3 = metal::floor(v_1.iextra.y) == 6.0;
    } else {
        local_3 = true;
    }
    bool _e42 = local_3;
    float fit = _e42 ? metal::mix(metal::fract(v_1.iextra.y), 1.0, metal::smoothstep(late ? 17.0 : 14.0, late ? 18.0 : 15.6, _e29)) : 1.0;
    float _e53 = draw.size.z;
    float _e60 = draw.size.y;
    float _e65 = draw.size.w;
    metal::float3 dims = ((((fit * BUILDING_BASE) * metal::pow(safe / metal::float3(10.0), metal::float3(_e53))) * _e60) * metal::float3(0.5, 0.5, _e65)) * metal::step(metal::float3(0.002), v_1.idims.xyz);
    float _e85 = draw.size.x;
    metal::float3 detail = ((static_cast<metal::float3>(v_1.offset.xyz) / metal::float3(256.0)) * _e85) * v_1.idims.w;
    float _e92 = grow_factor(v_1.ipos.w, draw);
    p_2 = (((v_1.anchor.xyz * dims) + detail) + metal::float3(0.0, dims.y, 0.0)) * _e92;
    float kind = metal::floor(v_1.iextra.y);
    float t_1 = frame.env.x;
    float ph = metal::fract(v_1.iextra.y) * 6.2832;
    if (kind == 2.0) {
        float r = metal::sin((t_1 * 1.3) + ph) * 0.09;
        float q_1 = metal::sin((t_1 * 0.9) + (ph * 1.7)) * 0.05;
        float _e133 = p_2.x;
        float _e135 = p_2.y;
        float _e137 = p_2.z;
        float _e141 = p_2.z;
        float _e143 = p_2.y;
        float _e147 = p_2.x;
        p_2 = metal::float3(_e133, _e135 - (_e137 * r), ((_e141 + (_e143 * r)) + (_e147 * q_1)) + ((metal::sin((t_1 * 1.1) + ph) * 0.35) * v_1.idims.w));
    } else {
        if (kind == 3.0) {
            float _e164 = p_2.z;
            float _e166 = p_2.y;
            p_2.z = _e164 + (metal::abs(_e166) * ((metal::sin((t_1 * 9.0) + ph) * 0.55) + 0.15));
        } else {
            if (kind == 4.0) {
                float k = 1.0 + (0.05 * metal::sin(t_1 * 3.0));
                metal::float3 _e187 = p_2;
                float _e191 = p_2.z;
                p_2 = metal::float3(_e187.xy * k, _e191);
            }
        }
    }
    float _e194 = p_2.z;
    p_2.z = _e194 + v_1.iextra.x;
    float c = metal::cos(v_1.ipos.z);
    float s = metal::sin(v_1.ipos.z);
    metal::float2 _e206 = tile_to_world(v_1.ipos.xy, draw);
    float _e208 = p_2.x;
    float _e211 = p_2.y;
    float _e215 = p_2.x;
    float _e218 = p_2.y;
    xy = _e206 + metal::float2((_e208 * c) - (_e211 * s), (_e215 * s) + (_e218 * c));
    if (kind == 1.0) {
        metal::float2 _e226 = xy;
        float _e239 = p_2.z;
        float _e246 = frame.sky.z;
        xy = _e226 + (((metal::float2(metal::sin((t_1 * 1.4) + ph), metal::cos((t_1 * 1.1) + (ph * 1.3))) * _e239) * 0.035) * _e246);
    }
    metal::float2 _e249 = xy;
    float _e251 = p_2.z;
    return metal::float3(_e249, _e251);
}

float cut_height(
    VIn v_2,
    constant Frame& frame
) {
    bool local_4 = {};
    float _e4 = frame.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_4 = v_2.idims.z <= 0.0;
    } else {
        local_4 = true;
    }
    bool _e15 = local_4;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = frame.viewport.z;
    return _e20 * (0.82 + (0.36 * metal::fract(static_cast<float>(v_2.iparams.w) * 0.381966)));
}

metal::float3 model_world(
    VIn v_3,
    constant Frame& frame,
    constant Draw& draw
) {
    metal::float3 _e1 = model_whole(v_3, frame, draw);
    float _e4 = cut_height(v_3, frame);
    return metal::float3(_e1.xy, metal::min(_e1.z, _e4));
}

metal::float3 model_normal(
    VIn v_4
) {
    float c_1 = metal::cos(v_4.ipos.z);
    float s_1 = metal::sin(v_4.ipos.z);
    return metal::float3((v_4.normal.x * c_1) - (v_4.normal.y * s_1), (v_4.normal.x * s_1) + (v_4.normal.y * c_1), v_4.normal.z);
}

metal::float3 model_color(
    VIn v_5
) {
    metal::float3 c_2 = v_5.color.xyz * metal::mix(metal::float3(1.0), v_5.itint.xyz, v_5.color.w);
    return ((c_2 * c_2) * ((c_2 * 0.305306) + metal::float3(0.682171))) + (c_2 * 0.012523);
}

struct vs_mainInput {
    metal::float4 anchor [[attribute(0)]];
    metal::int4 offset [[attribute(1)]];
    metal::float4 normal [[attribute(2)]];
    metal::float4 color [[attribute(3)]];
    metal::int2 uv [[attribute(4)]];
    metal::float4 ipos [[attribute(5)]];
    metal::float4 idims [[attribute(6)]];
    metal::float4 itint [[attribute(7)]];
    metal::uint4 iparams [[attribute(8)]];
    metal::float2 iextra [[attribute(9)]];
};
struct vs_mainOutput {
    metal::float4 pos [[position]];
    metal::float4 color [[user(loc0), center_perspective]];
};
vertex vs_mainOutput vs_main(
  vs_mainInput varyings [[stage_in]]
, constant Frame& frame [[buffer(8)]]
, constant Draw& draw [[buffer(9)]]
) {
    const VIn v = { varyings.anchor, varyings.offset, varyings.normal, varyings.color, varyings.uv, {}, varyings.ipos, varyings.idims, varyings.itint, varyings.iparams, varyings.iextra };
    VOut o = {};
    metal::float3 _e2 = model_world(v, frame, draw);
    metal::float4x4 _e6 = frame.occl_view_proj;
    o.pos = _e6 * metal::float4(_e2, 1.0);
    metal::float3 _e11 = model_color(v);
    float _e16 = frame.params.y;
    o.color = metal::float4(_e11, metal::clamp(_e2.z / _e16, 0.0, 1.0));
    VOut _e22 = o;
    const auto _tmp = _e22;
    return vs_mainOutput { _tmp.pos, _tmp.color };
}


struct fs_mainInput {
    metal::float4 color [[user(loc0), center_perspective]];
};
struct fs_mainOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment fs_mainOutput fs_main(
  fs_mainInput varyings_1 [[stage_in]]
, metal::float4 pos [[position]]
) {
    const VOut i = { pos, varyings_1.color };
    return fs_mainOutput { metal::float4(i.color.xyz * metal::min(1.0, (i.color.w * 3.0) + 0.12), i.color.w) };
}
