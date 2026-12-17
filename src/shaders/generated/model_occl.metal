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

float grow_factor(
    float birth,
    constant Frame& frame,
    constant Draw& draw
) {
    metal::float4 count = metal::float4(0.0);
    int i_1 = 0;
    if (birth <= 0.0) {
        return -(birth);
    }
    float _e7 = draw.misc.x;
    if (birth < _e7) {
        return 1.0;
    }
    float _e13 = draw.misc.y;
    if (birth >= _e13) {
        return 0.0;
    }
    uint2 loop_bound = uint2(4294967295u);
    bool loop_init = true;
    while(true) {
        if (metal::all(loop_bound == uint2(0u))) { break; }
        loop_bound -= uint2(loop_bound.y == 0u, 1u);
        if (!loop_init) {
            int _e39 = i_1;
            i_1 = as_type<int>(as_type<uint>(_e39) + as_type<uint>(1));
        }
        loop_init = false;
        int _e21 = i_1;
        if (_e21 < 4) {
        } else {
            break;
        }
        {
            metal::float4 _e24 = count;
            int _e31 = i_1;
            metal::float4 _e33 = frame.zoom_history.inner[_e31];
            count = _e24 + metal::select(metal::float4(0.0), metal::float4(1.0), _e33 > metal::float4(birth));
        }
    }
    metal::float4 _e41 = count;
    return metal::smoothstep(0.0, 1.0, metal::dot(_e41, metal::float4(0.0625)));
}

metal::float3 model_whole(
    VIn v_1,
    constant Frame& frame,
    constant Draw& draw
) {
    bool local = {};
    metal::float3 p_1 = {};
    metal::float2 xy = {};
    metal::float3 safe = metal::max(v_1.idims.xyz, metal::float3(0.001));
    bool late = metal::floor(v_1.iextra.y) == 5.0;
    float _e23 = frame.params.x;
    if (!(late)) {
        local = metal::floor(v_1.iextra.y) == 6.0;
    } else {
        local = true;
    }
    bool _e36 = local;
    float fit = _e36 ? metal::mix(metal::fract(v_1.iextra.y), 1.0, metal::smoothstep(late ? 17.0 : 14.0, late ? 18.0 : 15.6, _e23)) : 1.0;
    float _e47 = draw.size.z;
    float _e54 = draw.size.y;
    float _e59 = draw.size.w;
    metal::float3 dims = ((((fit * BUILDING_BASE) * metal::pow(safe / metal::float3(10.0), metal::float3(_e47))) * _e54) * metal::float3(0.5, 0.5, _e59)) * metal::step(metal::float3(0.002), v_1.idims.xyz);
    float _e79 = draw.size.x;
    metal::float3 detail = ((static_cast<metal::float3>(v_1.offset.xyz) / metal::float3(256.0)) * _e79) * v_1.idims.w;
    float _e86 = grow_factor(v_1.ipos.w, frame, draw);
    p_1 = (((v_1.anchor.xyz * dims) + detail) + metal::float3(0.0, dims.y, 0.0)) * metal::float3(metal::float2(0.76 + (0.24 * _e86)), _e86);
    float kind = metal::floor(v_1.iextra.y);
    float t = frame.env.x;
    float ph = metal::fract(v_1.iextra.y) * 6.2832;
    if (kind == 2.0) {
        float r = metal::sin((t * 1.3) + ph) * 0.09;
        float q = metal::sin((t * 0.9) + (ph * 1.7)) * 0.05;
        float _e133 = p_1.x;
        float _e135 = p_1.y;
        float _e137 = p_1.z;
        float _e141 = p_1.z;
        float _e143 = p_1.y;
        float _e147 = p_1.x;
        p_1 = metal::float3(_e133, _e135 - (_e137 * r), ((_e141 + (_e143 * r)) + (_e147 * q)) + ((metal::sin((t * 1.1) + ph) * 0.35) * v_1.idims.w));
    } else {
        if (kind == 3.0) {
            float _e164 = p_1.z;
            float _e166 = p_1.y;
            p_1.z = _e164 + (metal::abs(_e166) * ((metal::sin((t * 9.0) + ph) * 0.55) + 0.15));
        } else {
            if (kind == 4.0) {
                float k = 1.0 + (0.05 * metal::sin(t * 3.0));
                metal::float3 _e187 = p_1;
                float _e191 = p_1.z;
                p_1 = metal::float3(_e187.xy * k, _e191);
            }
        }
    }
    float _e194 = p_1.z;
    p_1.z = _e194 + v_1.iextra.x;
    float c = metal::cos(v_1.ipos.z);
    float s = metal::sin(v_1.ipos.z);
    metal::float2 _e206 = tile_to_world(v_1.ipos.xy, draw);
    float _e208 = p_1.x;
    float _e211 = p_1.y;
    float _e215 = p_1.x;
    float _e218 = p_1.y;
    xy = _e206 + metal::float2((_e208 * c) - (_e211 * s), (_e215 * s) + (_e218 * c));
    if (kind == 1.0) {
        metal::float2 _e226 = xy;
        float _e239 = p_1.z;
        float _e246 = frame.sky.z;
        xy = _e226 + (((metal::float2(metal::sin((t * 1.4) + ph), metal::cos((t * 1.1) + (ph * 1.3))) * _e239) * 0.035) * _e246);
    }
    metal::float2 _e249 = xy;
    float _e251 = p_1.z;
    return metal::float3(_e249, _e251);
}

float cut_height(
    VIn v_2,
    constant Frame& frame
) {
    bool local_1 = {};
    float _e4 = frame.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_1 = v_2.idims.z <= 0.0;
    } else {
        local_1 = true;
    }
    bool _e15 = local_1;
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
