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
    metal::float3 world;
    metal::float3 normal;
    metal::float4 color;
    metal::float2 uv;
    uint material;
    float seed;
    metal::float4 mark;
    float opacity;
    char _pad9[4];
    metal::float2 cut;
};
constant float BUILDING_BASE = 10.0;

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
    bool local_10 = {};
    bool local_11 = {};
    bool local_12 = {};
    float code = draw.misc.w;
    if (code <= 0.0) {
        return true;
    }
    float row = metal::floor(code / 16384.0);
    float col = metal::floor((code - (row * 16384.0)) / 128.0);
    metal::float2 q_1 = (p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - metal::float2(col, row);
    if (q_1.x >= 0.0) {
        local_10 = q_1.y >= 0.0;
    } else {
        local_10 = false;
    }
    bool _e35 = local_10;
    if (_e35) {
        local_11 = q_1.x < 1.0;
    } else {
        local_11 = false;
    }
    bool _e42 = local_11;
    if (_e42) {
        local_12 = q_1.y < 1.0;
    } else {
        local_12 = false;
    }
    bool _e49 = local_12;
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

float shadow_tap(
    metal::float3 p_4,
    metal::float2 o_1,
    constant Frame& frame,
    metal::depth2d<float, metal::access::sample> shadow_tex,
    metal::sampler shadow_smp
) {
    float _e8 = frame.sun_dir.w;
    float _e12 = shadow_tex.sample_compare(shadow_smp, p_4.xy + (o_1 * _e8), p_4.z);
    return _e12;
}

float shadow_narrow(
    metal::float3 world,
    constant Frame& frame,
    metal::depth2d<float, metal::access::sample> shadow_tex,
    metal::sampler shadow_smp
) {
    float _e4 = frame.fall.z;
    if (_e4 < 0.5) {
        return 1.0;
    }
    metal::float4x4 _e10 = frame.light_uv;
    metal::float3 p_8 = (_e10 * metal::float4(world, 1.0)).xyz;
    float _e18 = shadow_tap(p_8, metal::float2(-1.4, -0.5), frame, shadow_tex, shadow_smp);
    float _e22 = shadow_tap(p_8, metal::float2(0.5, -1.4), frame, shadow_tex, shadow_smp);
    float _e27 = shadow_tap(p_8, metal::float2(1.4, 0.5), frame, shadow_tex, shadow_smp);
    float _e32 = shadow_tap(p_8, metal::float2(-0.5, 1.4), frame, shadow_tex, shadow_smp);
    return (((_e18 + _e22) + _e27) + _e32) * 0.25;
}

float shadow_wide(
    metal::float3 world_1,
    constant Frame& frame,
    metal::depth2d<float, metal::access::sample> shadow_tex,
    metal::sampler shadow_smp
) {
    float s = 0.0;
    float y = -1.0;
    float x = {};
    float _e4 = frame.fall.z;
    if (_e4 < 0.5) {
        return 1.0;
    }
    float _e11 = frame.fall.z;
    if (_e11 < 1.5) {
        float _e14 = shadow_narrow(world_1, frame, shadow_tex, shadow_smp);
        return _e14;
    }
    metal::float4x4 _e17 = frame.light_uv;
    metal::float3 p_9 = (_e17 * metal::float4(world_1, 1.0)).xyz;
    uint2 loop_bound = uint2(4294967295u);
    bool loop_init = true;
    while(true) {
        if (metal::all(loop_bound == uint2(0u))) { break; }
        loop_bound -= uint2(loop_bound.y == 0u, 1u);
        if (!loop_init) {
            float _e53 = y;
            y = _e53 + 1.0;
        }
        loop_init = false;
        float _e26 = y;
        if (_e26 <= 1.1) {
        } else {
            break;
        }
        {
            x = -1.0;
            uint2 loop_bound_1 = uint2(4294967295u);
            bool loop_init_1 = true;
            while(true) {
                if (metal::all(loop_bound_1 == uint2(0u))) { break; }
                loop_bound_1 -= uint2(loop_bound_1.y == 0u, 1u);
                if (!loop_init_1) {
                    float _e50 = x;
                    x = _e50 + 1.0;
                }
                loop_init_1 = false;
                float _e31 = x;
                if (_e31 <= 1.1) {
                } else {
                    break;
                }
                {
                    float _e34 = s;
                    float _e35 = x;
                    float _e36 = y;
                    float _e40 = y;
                    float _e41 = x;
                    float _e48 = shadow_tap(p_9, metal::float2(_e35 + (_e36 * 0.35), _e40 - (_e41 * 0.35)) * 3.6, frame, shadow_tex, shadow_smp);
                    s = _e34 + _e48;
                }
            }
        }
    }
    float _e56 = s;
    return _e56 / 9.0;
}

metal::float4 occlusion(
    metal::float2 xy,
    constant Frame& frame,
    metal::texture2d<float, metal::access::sample> occl_tex,
    metal::sampler occl_smp
) {
    metal::float4x4 _e3 = frame.occl_uv;
    metal::float2 uv_1 = (_e3 * metal::float4(xy, 0.0, 1.0)).xy;
    metal::float4 s_1 = occl_tex.sample(occl_smp, uv_1, metal::level(0.0));
    float _e18 = frame.params.y;
    return metal::float4(s_1.xyz, s_1.w * _e18);
}

float cloud_shade(
    metal::float2 xy_1,
    constant Frame& frame,
    metal::texture2d<float, metal::access::sample> grain_tex,
    metal::sampler grain_smp
) {
    float _e4 = frame.sky.x;
    float _e8 = frame.env.y;
    if ((_e4 * (1.0 - _e8)) < 0.12) {
        return 1.0;
    }
    float _e20 = frame.cloud_a.z;
    metal::float4 _e24 = frame.cloud_a;
    metal::float4 _e28 = grain_tex.sample(grain_smp, (xy_1 * _e20) + _e24.xy, metal::level(1.0));
    float a = _e28.x;
    float _e35 = frame.cloud_b.z;
    metal::float4 _e39 = frame.cloud_b;
    metal::float4 _e43 = grain_tex.sample(grain_smp, (xy_1 * _e35) + _e39.xy, metal::level(1.0));
    float b = _e43.x;
    float _e48 = frame.cloud_a.w;
    float n_1 = metal::mix(a, b, _e48);
    float _e56 = frame.sky.x;
    float _e63 = frame.env.y;
    return 1.0 - (((metal::smoothstep(0.46, 0.72, n_1) * _e56) * 0.13) * (1.0 - _e63));
}

metal::float4 grain(
    metal::float2 xy_2,
    constant Frame& frame,
    metal::texture2d<float, metal::access::sample> grain_tex,
    metal::sampler grain_smp
) {
    float _e4 = frame.fall.w;
    if (_e4 < 0.5) {
        return metal::float4(0.5);
    }
    float _e14 = frame.grain_a.z;
    metal::float4 _e18 = frame.grain_a;
    metal::float4 a_1 = grain_tex.sample(grain_smp, (xy_2 * _e14) + _e18.xy);
    float _e27 = frame.grain_b.z;
    metal::float4 _e31 = frame.grain_b;
    metal::float4 b_1 = grain_tex.sample(grain_smp, (xy_2 * _e27) + _e31.xy);
    float _e38 = frame.grain_a.w;
    return metal::mix(a_1, b_1, _e38);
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
    float _e7 = frame.rise.x;
    if (_e7 == 0.0) {
        float _e13 = draw.misc.x;
        float _e18 = draw.misc.y;
        float t = metal::clamp((_e13 - birth) / _e18, 0.0, 1.0);
        float u = 1.0 - t;
        return (1.0 - ((u * u) * u)) + (((0.22 * t) * u) * u);
    }
    float _e37 = draw.misc.x;
    if (birth < _e37) {
        return 1.0;
    }
    float _e43 = draw.misc.y;
    if (birth >= _e43) {
        return 0.0;
    }
    uint2 loop_bound_2 = uint2(4294967295u);
    bool loop_init_2 = true;
    while(true) {
        if (metal::all(loop_bound_2 == uint2(0u))) { break; }
        loop_bound_2 -= uint2(loop_bound_2.y == 0u, 1u);
        if (!loop_init_2) {
            int _e69 = i_1;
            i_1 = as_type<int>(as_type<uint>(_e69) + as_type<uint>(1));
        }
        loop_init_2 = false;
        int _e51 = i_1;
        if (_e51 < 4) {
        } else {
            break;
        }
        {
            metal::float4 _e54 = count;
            int _e61 = i_1;
            metal::float4 _e63 = frame.zoom_history.inner[_e61];
            count = _e54 + metal::select(metal::float4(0.0), metal::float4(1.0), _e63 > metal::float4(birth));
        }
    }
    metal::float4 _e71 = count;
    return metal::smoothstep(0.0, 1.0, metal::dot(_e71, metal::float4(0.0625)));
}

metal::float2 standing(
    VIn v_1,
    constant Frame& frame,
    constant Draw& draw
) {
    bool local_13 = {};
    float _e4 = frame.tide.x;
    if (!((_e4 == 0.0))) {
        local_13 = v_1.ipos.w <= 0.0;
    } else {
        local_13 = true;
    }
    bool _e15 = local_13;
    if (_e15) {
        return metal::float2(1.0);
    }
    float late = metal::fract((static_cast<float>(v_1.iparams.w) * 0.618034) + (v_1.ipos.z * 3.7));
    metal::float2 _e31 = tile_to_world(v_1.ipos.xy, draw);
    float _e32 = since_front(_e31, frame);
    float _e36 = frame.tide.x;
    if (_e36 == 1.0) {
        float u_1 = metal::clamp(((_e32 + 1.35) - (0.7 * late)) / 0.85, 0.0, 1.0);
        return metal::float2(1.0 - (u_1 * u_1), 1.0 - (0.1 * metal::sin(u_1 * 3.14159)));
    }
    float u_2 = metal::clamp(((_e32 + 0.3) - (0.75 * late)) / 1.25, 0.0, 1.0);
    float w_1 = 1.0 - u_2;
    return metal::float2(1.0 - ((w_1 * w_1) * w_1), 1.0 + ((0.26 * metal::sin(u_2 * 9.42478)) * w_1));
}

float snug_fit(
    VIn v_2,
    constant Frame& frame
) {
    bool local_14 = {};
    bool late_1 = metal::floor(v_2.iextra.y) == 5.0;
    float _e18 = frame.params.x;
    if (!(late_1)) {
        local_14 = metal::floor(v_2.iextra.y) == 6.0;
    } else {
        local_14 = true;
    }
    bool _e31 = local_14;
    return _e31 ? metal::mix(metal::fract(v_2.iextra.y), 1.0, metal::smoothstep(late_1 ? 17.0 : 14.0, late_1 ? 18.0 : 15.6, _e18)) : 1.0;
}

metal::float3 model_whole(
    VIn v_3,
    constant Frame& frame,
    constant Draw& draw
) {
    bool local_15 = {};
    metal::float3 p_5 = {};
    metal::float2 xy_3 = {};
    metal::float2 _e1 = standing(v_3, frame, draw);
    bool _e4 = in_part(v_3.ipos.xy, draw);
    if (!(!(_e4))) {
        local_15 = _e1.x <= 0.0;
    } else {
        local_15 = true;
    }
    bool _e13 = local_15;
    if (_e13) {
        return metal::float3(0.0);
    }
    metal::float3 safe = metal::max(v_3.idims.xyz, metal::float3(0.001));
    float _e21 = snug_fit(v_3, frame);
    float _e30 = draw.size.z;
    float _e37 = draw.size.y;
    float _e42 = draw.size.w;
    metal::float3 dims = ((((_e21 * BUILDING_BASE) * metal::pow(safe / metal::float3(10.0), metal::float3(_e30))) * _e37) * metal::float3(0.5, 0.5, _e42)) * metal::step(metal::float3(0.002), v_3.idims.xyz);
    float _e62 = draw.size.x;
    metal::float3 detail = ((static_cast<metal::float3>(v_3.offset.xyz) / metal::float3(256.0)) * _e62) * v_3.idims.w;
    float _e69 = grow_factor(v_3.ipos.w, frame, draw);
    float _e86 = frame.rise.x;
    p_5 = (((v_3.anchor.xyz * dims) + detail) + metal::float3(0.0, dims.y, 0.0)) * metal::float3(metal::float2(metal::mix(_e69, 0.76 + (0.24 * _e69), _e86)), _e69);
    metal::float3 _e92 = p_5;
    p_5 = _e92 * ((v_3.idims.z > 0.0) ? metal::float3(metal::float2(1.5 - (0.5 * _e1.y)), _e1.y) : metal::float3(_e1.x));
    float kind = metal::floor(v_3.iextra.y);
    float t_1 = frame.env.x;
    float ph = metal::fract(v_3.iextra.y) * 6.2832;
    if (kind == 2.0) {
        float r = metal::sin((t_1 * 1.3) + ph) * 0.09;
        float q_2 = metal::sin((t_1 * 0.9) + (ph * 1.7)) * 0.05;
        float _e138 = p_5.x;
        float _e140 = p_5.y;
        float _e142 = p_5.z;
        float _e146 = p_5.z;
        float _e148 = p_5.y;
        float _e152 = p_5.x;
        p_5 = metal::float3(_e138, _e140 - (_e142 * r), ((_e146 + (_e148 * r)) + (_e152 * q_2)) + ((metal::sin((t_1 * 1.1) + ph) * 0.35) * v_3.idims.w));
    } else {
        if (kind == 3.0) {
            float _e169 = p_5.z;
            float _e171 = p_5.y;
            p_5.z = _e169 + (metal::abs(_e171) * ((metal::sin((t_1 * 9.0) + ph) * 0.55) + 0.15));
        } else {
            if (kind == 4.0) {
                float k = 1.0 + (0.05 * metal::sin(t_1 * 3.0));
                metal::float3 _e192 = p_5;
                float _e196 = p_5.z;
                p_5 = metal::float3(_e192.xy * k, _e196);
            } else {
                if (kind == 7.0) {
                    float d_1 = static_cast<float>(v_3.offset.w) / 256.0;
                    float s_2 = (metal::sin(ph) * 0.62) * d_1;
                    metal::float3 _e209 = p_5;
                    float _e218 = draw.size.x;
                    p_5 = _e209 + (((metal::float3(s_2, 0.0, metal::abs(s_2) * 0.22) * _e218) * v_3.idims.w) * metal::step(0.01, metal::abs(d_1)));
                }
            }
        }
    }
    float _e229 = p_5.z;
    p_5.z = _e229 + v_3.iextra.x;
    float c_1 = metal::cos(v_3.ipos.z);
    float s_3 = metal::sin(v_3.ipos.z);
    metal::float2 _e241 = tile_to_world(v_3.ipos.xy, draw);
    float _e243 = p_5.x;
    float _e246 = p_5.y;
    float _e250 = p_5.x;
    float _e253 = p_5.y;
    xy_3 = _e241 + metal::float2((_e243 * c_1) - (_e246 * s_3), (_e250 * s_3) + (_e253 * c_1));
    if (kind == 1.0) {
        metal::float2 _e261 = xy_3;
        float _e274 = p_5.z;
        float _e281 = frame.sky.z;
        xy_3 = _e261 + (((metal::float2(metal::sin((t_1 * 1.4) + ph), metal::cos((t_1 * 1.1) + (ph * 1.3))) * _e274) * 0.035) * _e281);
    }
    metal::float2 _e284 = xy_3;
    float _e286 = p_5.z;
    return metal::float3(_e284, _e286);
}

float cut_height(
    VIn v_4,
    constant Frame& frame
) {
    bool local_16 = {};
    float _e4 = frame.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_16 = v_4.idims.z <= 0.0;
    } else {
        local_16 = true;
    }
    bool _e15 = local_16;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = frame.viewport.z;
    return _e20 * (0.82 + (0.36 * metal::fract(static_cast<float>(v_4.iparams.w) * 0.381966)));
}

float sunk(
    VIn v_5,
    constant Frame& frame,
    constant Draw& draw
) {
    bool local_17 = {};
    float _e4 = frame.tide.x;
    if (!((_e4 == 0.0))) {
        local_17 = v_5.idims.z <= 0.0;
    } else {
        local_17 = true;
    }
    bool _e15 = local_17;
    if (_e15) {
        return 0.0;
    }
    float _e17 = snug_fit(v_5, frame);
    float _e27 = draw.size.z;
    float _e33 = draw.size.y;
    float _e38 = draw.size.w;
    float _e43 = draw.size.x;
    float tall = ((((_e17 * BUILDING_BASE) * metal::pow(v_5.idims.z / BUILDING_BASE, _e27)) * _e33) * _e38) + ((4.0 * _e43) * v_5.idims.w);
    metal::float2 _e50 = standing(v_5, frame, draw);
    float _e54 = cut_height(v_5, frame);
    return (1.0 - _e50.x) * metal::min(tall, _e54);
}

metal::float3 model_world(
    VIn v_6,
    constant Frame& frame,
    constant Draw& draw
) {
    metal::float3 _e1 = model_whole(v_6, frame, draw);
    float _e4 = cut_height(v_6, frame);
    float _e6 = sunk(v_6, frame, draw);
    return metal::float3(_e1.xy, metal::min(_e1.z, _e4) - _e6);
}

metal::float3 model_normal(
    VIn v_7
) {
    float c_2 = metal::cos(v_7.ipos.z);
    float s_4 = metal::sin(v_7.ipos.z);
    return metal::float3((v_7.normal.x * c_2) - (v_7.normal.y * s_4), (v_7.normal.x * s_4) + (v_7.normal.y * c_2), v_7.normal.z);
}

bool is_leafy(
    VIn v_8
) {
    bool local_18 = {};
    bool local_19 = {};
    bool local_20 = {};
    bool local_21 = {};
    bool local_22 = {};
    metal::float3 c_3 = v_8.color.xyz;
    if (!((metal::floor(v_8.iextra.y) == 1.0))) {
        if (v_8.idims.z <= 0.0) {
            local_19 = v_8.anchor.w < 0.004;
        } else {
            local_19 = false;
        }
        bool _e22 = local_19;
        if (_e22) {
            local_20 = v_8.color.w < 0.5;
        } else {
            local_20 = false;
        }
        bool _e30 = local_20;
        if (_e30) {
            local_21 = c_3.y > (c_3.x * 1.12);
        } else {
            local_21 = false;
        }
        bool _e39 = local_21;
        if (_e39) {
            local_22 = c_3.y > (c_3.z * 1.35);
        } else {
            local_22 = false;
        }
        bool _e48 = local_22;
        local_18 = _e48;
    } else {
        local_18 = true;
    }
    bool _e50 = local_18;
    return _e50;
}

metal::float3 model_color(
    VIn v_9
) {
    metal::float3 c_4 = v_9.color.xyz * metal::mix(metal::float3(1.0), v_9.itint.xyz, v_9.color.w);
    return ((c_4 * c_4) * ((c_4 * 0.305306) + metal::float3(0.682171))) + (c_4 * 0.012523);
}

float height_at(
    metal::float2 p_6,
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
    metal::float2 uv_2 = metal::float2(_e11, _e15) + ((p_6 * _e20) * metal::float2(1.0, -1.3333334));
    metal::float4 _e30 = elevation_tex.sample(elevation_sampler, uv_2, metal::level(0.0));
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
    metal::float2 p_7
) {
    return metal::fract(metal::sin(metal::dot(p_7, metal::float2(12.9898, 78.233))) * 43758.547);
}
uint naga_f2u32(float value) {
    return static_cast<uint>(metal::clamp(value, 0.0, 4294967000.0));
}


struct vs_mainInput {
    metal::float4 anchor [[attribute(0)]];
    metal::int4 offset [[attribute(1)]];
    metal::float4 normal [[attribute(2)]];
    metal::float4 color [[attribute(3)]];
    metal::int2 uv_1 [[attribute(4)]];
    metal::float4 ipos [[attribute(5)]];
    metal::float4 idims [[attribute(6)]];
    metal::float4 itint [[attribute(7)]];
    metal::uint4 iparams [[attribute(8)]];
    metal::float2 iextra [[attribute(9)]];
};
struct vs_mainOutput {
    metal::float4 pos [[position]];
    metal::float3 world [[user(loc0), center_perspective]];
    metal::float3 normal [[user(loc1), center_perspective]];
    metal::float4 color [[user(loc2), center_perspective]];
    metal::float2 uv [[user(loc3), center_perspective]];
    uint material [[user(loc4), flat]];
    float seed [[user(loc5), flat]];
    metal::float4 mark [[user(loc6), flat]];
    float opacity [[user(loc8), flat]];
    metal::float2 cut [[user(loc7), center_perspective]];
};
vertex vs_mainOutput vs_main(
  vs_mainInput varyings [[stage_in]]
, constant Frame& frame [[buffer(8)]]
, constant Draw& draw [[buffer(9)]]
, metal::texture2d<float, metal::access::sample> elevation_tex [[texture(3)]]
, metal::sampler elevation_sampler [[sampler(3)]]
) {
    const VIn v = { varyings.anchor, varyings.offset, varyings.normal, varyings.color, varyings.uv_1, {}, varyings.ipos, varyings.idims, varyings.itint, varyings.iparams, varyings.iextra };
    VOut o = {};
    metal::float2 uv = {};
    bool local = {};
    bool local_1 = {};
    bool local_2 = {};
    bool local_3 = {};
    metal::float3 _e2 = model_whole(v, frame, draw);
    float _e6 = grow_factor(v.ipos.w, frame, draw);
    float _e13 = frame.rise.x;
    o.opacity = metal::mix(1.0, metal::smoothstep(0.0, 0.85, _e6), _e13);
    float _e16 = cut_height(v, frame);
    o.world = metal::float3(_e2.xy, metal::min(_e2.z, _e16));
    float _e30 = o.world.z;
    o.cut = metal::float2((_e2.z > _e16) ? 1.0 : 0.0, _e16 - _e30);
    float _e35 = o.world.z;
    float _e36 = sunk(v, frame, draw);
    o.world.z = _e35 - _e36;
    metal::float2 _e40 = tile_to_world(v.ipos.xy, draw);
    float _e41 = height_at(_e40, frame, elevation_tex, elevation_sampler);
    metal::float3 _e43 = o.world;
    float _e45 = height_at(_e43.xy, frame, elevation_tex, elevation_sampler);
    float _e54 = o.world.z;
    float lift = metal::mix(_e45, _e41, metal::smoothstep(0.0, metal::max(3.0, metal::abs(_e45 - _e41) * 2.0), _e54));
    metal::float3 _e59 = o.world;
    metal::float3 raised = _e59 + metal::float3(0.0, 0.0, lift);
    metal::float4x4 _e67 = frame.view_proj;
    o.pos = _e67 * metal::float4(raised, 1.0);
    metal::float3 _e72 = model_normal(v);
    o.normal = _e72;
    metal::float3 _e74 = model_color(v);
    o.color = metal::float4(_e74, v.normal.w);
    o.material = naga_f2u32((v.anchor.w * 127.0) + 0.5);
    uv = static_cast<metal::float2>(v.uv) / metal::float2(256.0);
    float _e94 = o.cut.x;
    if (_e94 > 0.0) {
        float _e98 = uv.y;
        uv.y = _e98 * (_e16 / _e2.z);
    }
    uint _e103 = o.material;
    if (!((_e103 == 1u))) {
        uint _e110 = o.material;
        local = _e110 == 5u;
    } else {
        local = true;
    }
    bool _e114 = local;
    if (_e114) {
        metal::float2 _e115 = uv;
        uv = _e115 * metal::float2(static_cast<float>(v.iparams.x), static_cast<float>(v.iparams.z));
    }
    uint _e125 = o.material;
    if (!((_e125 == 2u))) {
        uint _e132 = o.material;
        local_1 = _e132 == 6u;
    } else {
        local_1 = true;
    }
    bool _e136 = local_1;
    if (_e136) {
        metal::float2 _e137 = uv;
        uv = _e137 * metal::float2(static_cast<float>(v.iparams.y), static_cast<float>(v.iparams.z));
    }
    uint _e147 = o.material;
    if (!((_e147 == 5u))) {
        uint _e154 = o.material;
        local_2 = _e154 == 6u;
    } else {
        local_2 = true;
    }
    bool _e158 = local_2;
    if (_e158) {
        o.material = 4u;
    }
    uint _e162 = o.material;
    if (_e162 == 0u) {
        bool _e167 = is_leafy(v);
        local_3 = _e167;
    } else {
        local_3 = false;
    }
    bool _e169 = local_3;
    if (_e169) {
        o.material = 9u;
    }
    o.mark = metal::float4(v.itint.xyz, 1.0 - v.itint.w);
    metal::float2 _e181 = uv;
    o.uv = _e181;
    o.seed = static_cast<float>(v.iparams.w);
    if (v.iparams.x >= 253u) {
        if (v.iparams.x == 255u) {
            o.seed = -1.0;
        } else {
            float _e197 = o.seed;
            o.seed = _e197 + 1000.0;
        }
        metal::float4x4 _e202 = frame.view_proj;
        metal::float4 _e205 = frame.eye;
        metal::float4 toward = _e202 * metal::float4(raised + (metal::normalize(_e205.xyz - raised) * ((v.iparams.x == 255u) ? 110.0 : ((v.iparams.x == 254u) ? 46.0 : 4.0))), 1.0);
        float _e234 = o.pos.w;
        o.pos.z = (toward.z / toward.w) * _e234;
    }
    VOut _e236 = o;
    const auto _tmp = _e236;
    return vs_mainOutput { _tmp.pos, _tmp.world, _tmp.normal, _tmp.color, _tmp.uv, _tmp.material, _tmp.seed, _tmp.mark, _tmp.opacity, _tmp.cut };
}


struct fs_mainInput {
    metal::float3 world_2 [[user(loc0), center_perspective]];
    metal::float3 normal [[user(loc1), center_perspective]];
    metal::float4 color [[user(loc2), center_perspective]];
    metal::float2 uv_1 [[user(loc3), center_perspective]];
    uint material [[user(loc4), flat]];
    float seed [[user(loc5), flat]];
    metal::float4 mark [[user(loc6), flat]];
    float opacity [[user(loc8), flat]];
    metal::float2 cut [[user(loc7), center_perspective]];
};
struct fs_mainOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment fs_mainOutput fs_main(
  fs_mainInput varyings_1 [[stage_in]]
, metal::float4 pos [[position]]
, constant Frame& frame [[buffer(8)]]
, metal::depth2d<float, metal::access::sample> shadow_tex [[texture(0)]]
, metal::sampler shadow_smp [[sampler(0)]]
, metal::texture2d<float, metal::access::sample> occl_tex [[texture(1)]]
, metal::sampler occl_smp [[sampler(1)]]
, metal::texture2d<float, metal::access::sample> grain_tex [[texture(2)]]
, metal::sampler grain_smp [[sampler(2)]]
) {
    const VOut i = { pos, varyings_1.world_2, varyings_1.normal, varyings_1.color, varyings_1.uv_1, varyings_1.material, varyings_1.seed, varyings_1.mark, varyings_1.opacity, {}, varyings_1.cut };
    metal::float3 n = {};
    metal::float3 base = {};
    bool local_4 = {};
    float gloss = 0.1;
    metal::float3 glow = metal::float3(0.0);
    bool local_5 = {};
    bool local_6 = {};
    metal::float2 q = {};
    metal::float2 half_size = metal::float2(0.27, 0.31);
    metal::float3 glass = {};
    metal::float3 wall = {};
    metal::float3 cc = {};
    bool local_7 = {};
    bool local_8 = {};
    float sh = 1.0;
    metal::float3 c = {};
    bool local_9 = {};
    n = metal::normalize(i.normal);
    metal::float4 _e6 = frame.eye;
    metal::float3 v_10 = metal::normalize(_e6.xyz - i.world);
    base = i.color.xyz;
    if (i.cut.x > 0.999) {
        local_4 = i.cut.y < 0.02;
    } else {
        local_4 = false;
    }
    bool sliced = local_4;
    if (sliced) {
        n = metal::float3(0.0, 0.0, 1.0);
        base = metal::mix(i.mark.xyz * i.mark.xyz, metal::float3(0.66, 0.52, 0.38), 0.62);
    }
    float baked = sliced ? 1.0 : i.color.w;
    float night = frame.env.y;
    metal::float2 fw = metal::fwidth(i.uv);
    if (i.material >= 1u) {
        local_5 = i.material <= 4u;
    } else {
        local_5 = false;
    }
    bool _e65 = local_5;
    if (_e65) {
        local_6 = !(sliced);
    } else {
        local_6 = false;
    }
    bool _e70 = local_6;
    if (_e70) {
        metal::float2 cell = metal::floor(i.uv);
        q = metal::fract(i.uv) - metal::float2(0.5, 0.48);
        if (i.material == 4u) {
            half_size = metal::float2(0.42, 0.43);
        }
        metal::float2 _e91 = q;
        metal::float2 _e93 = half_size;
        metal::float2 e = (metal::abs(_e91) - _e93) + metal::float2(0.09);
        float d_2 = (metal::length(metal::max(e, metal::float2(0.0))) + metal::min(metal::max(e.x, e.y), 0.0)) - 0.09;
        float px = metal::max(metal::max(fw.x, fw.y), 0.0001);
        float sharp = 1.0 - metal::smoothstep(0.35, 0.75, px);
        float inside = metal::smoothstep(px * 0.6, -(px) * 0.6, d_2);
        float frame_band = metal::smoothstep(px * 0.6, -(px) * 0.6, d_2 - 0.085) - inside;
        float _e138 = hash(cell + metal::float2(i.seed * 3.1));
        float _e148 = q.y;
        glass = metal::mix(metal::float3(0.075, 0.13, 0.19), metal::float3(0.16, 0.27, 0.36), metal::clamp(_e148 + 0.5, 0.0, 1.0));
        metal::float3 _e156 = glass;
        glass = metal::mix(_e156, metal::float3(0.95, 0.6, 0.2), metal::step(0.84, _e138) * 0.75);
        float _e169 = hash(metal::float2(i.seed, 4.7));
        float first = (0.6 * _e169) + (0.15 * metal::fract(_e138 * 17.0));
        float dusk = metal::smoothstep(first, first + 0.25, night);
        float _e184 = frame.lamp_a.w;
        float lit = metal::step(1.0 - (_e184 * ((i.material == 4u) ? 0.71 : 1.0)), _e138) * dusk;
        if (i.material == 4u) {
            metal::float3 _e199 = base;
            float _e207 = q.y;
            glass = metal::mix(_e199 * 0.55, metal::float3(0.32, 0.55, 0.68), metal::clamp((0.25 + _e207) + (_e138 * 0.45), 0.0, 1.0));
        }
        metal::float3 _e217 = glass;
        float _e219 = q.y;
        glass = _e217 * (1.0 - (0.45 * metal::smoothstep(0.1, 0.33, _e219)));
        float cover = (i.material == 4u) ? 0.66 : 0.3;
        metal::float3 _e234 = base;
        metal::float3 _e235 = base;
        wall = metal::mix(_e234, metal::mix(_e235, metal::float3(0.92, 0.86, 0.76), 0.6), frame_band * ((i.material == 4u) ? 0.0 : 0.8));
        metal::float3 _e251 = wall;
        metal::float3 _e252 = glass;
        wall = metal::mix(_e251, _e252, inside);
        metal::float3 _e254 = base;
        metal::float3 _e255 = glass;
        metal::float3 _e257 = wall;
        base = metal::mix(metal::mix(_e254, _e255, cover), _e257, sharp);
        metal::float4 _e261 = frame.lamp_a;
        metal::float4 _e265 = frame.lamp_b;
        metal::float3 lamp = metal::mix(_e261.xyz, _e265.xyz, metal::fract(_e138 * 7.3));
        metal::float3 _e271 = glow;
        float _e278 = frame.lamp_b.w;
        float _e284 = frame.lamp_b.w;
        glow = _e271 + (lamp * metal::mix(((dusk * cover) * 0.29) * _e278, (lit * inside) * _e284, sharp));
        float _e289 = gloss;
        gloss = metal::mix(_e289, 0.55, inside * sharp);
        metal::float3 _e293 = n;
        n = metal::normalize(_e293 + ((metal::float3(0.0, 0.0, 0.1) * inside) * sharp));
    }
    if (i.material == 8u) {
        metal::float3 _e305 = n;
        metal::float4 _e308 = frame.sun_dir;
        float soft = 0.5 + (0.5 * metal::dot(_e305, metal::normalize(_e308.xyz + metal::float3(0.0, 0.0, 0.25))));
        metal::float3 _e321 = n;
        float rim = metal::pow(1.0 - metal::max(metal::dot(_e321, v_10), 0.0), 2.5);
        metal::float3 lo = metal::mix(metal::float3(0.7, 0.74, 0.86), metal::float3(0.16, 0.19, 0.32), night);
        metal::float3 hi = metal::mix(metal::float3(1.0, 0.99, 0.965), metal::float3(0.42, 0.46, 0.62), night);
        metal::float4 _e364 = frame.sun_color;
        cc = metal::mix(lo, hi, (metal::smoothstep(0.05, 0.95, soft) * metal::mix(0.62, 1.0, i.color.w)) + (rim * 0.22)) * metal::mix(metal::float3(1.0), metal::normalize(_e364.xyz + metal::float3(0.6)) * 1.73, 0.3);
        metal::float3 _e376 = cc;
        float _e380 = frame.fall.x;
        cc = _e376 * (1.0 - (_e380 * 0.18));
        metal::float3 _e386 = cc;
        return fs_mainOutput { metal::float4(_e386, 1.0) * i.opacity };
    }
    if (i.cut.x > 0.0) {
        local_7 = !(sliced);
    } else {
        local_7 = false;
    }
    bool _e399 = local_7;
    if (_e399) {
        float _e405 = frame.viewport.z;
        float fade = i.cut.x * metal::smoothstep(_e405 * 0.45, 0.0, i.cut.y);
        metal::float3 _e413 = base;
        base = metal::mix(_e413, metal::float3(0.74, 0.6, 0.45), fade * 0.65);
        metal::float3 _e421 = glow;
        glow = _e421 * (1.0 - fade);
        float _e425 = gloss;
        gloss = _e425 * (1.0 - fade);
    }
    metal::float4 _e443 = grain((i.world.xy * 1.6) + metal::float2(i.world.z * 1.1, i.world.z * 1.7), frame, grain_tex, grain_smp);
    metal::float3 _e444 = n;
    n = metal::normalize(_e444 + (metal::float3(_e443.zw - metal::float2(0.5), (_e443.x - 0.5) * 0.5) * 0.2));
    metal::float3 _e459 = base;
    base = _e459 * (0.95 + (_e443.y * 0.1));
    if (i.material == 7u) {
        metal::float3 _e469 = glow;
        metal::float3 _e470 = base;
        glow = _e469 + (_e470 * ((night * 1.5) + 0.12));
    }
    float _e480 = frame.env.w;
    float _e482 = n.z;
    float snow = (_e480 * metal::smoothstep(0.35, 0.75, _e482 + ((_e443.x - 0.5) * 0.5))) * metal::step(0.0, i.seed);
    metal::float3 _e497 = base;
    base = metal::mix(_e497, metal::float3(0.9, 0.93, 0.97), snow);
    metal::float3 _e503 = base;
    float _e507 = frame.env.z;
    base = _e503 * (1.0 - (_e507 * 0.22));
    float _e513 = gloss;
    float _e517 = frame.env.z;
    gloss = _e513 + (_e517 * 0.35);
    metal::float3 _e521 = base;
    base = metal::mix(_e521, i.mark.xyz * i.mark.xyz, i.mark.w * 0.62);
    metal::float3 _e532 = glow;
    glow = _e532 + (((i.mark.xyz * i.mark.xyz) * i.mark.w) * 0.16);
    metal::float4 _e546 = frame.sun_dir;
    metal::float3 l = _e546.xyz;
    metal::float3 _e548 = n;
    float nl = metal::dot(_e548, l);
    if (!((i.seed < 0.0))) {
        local_8 = i.seed >= 1000.0;
    } else {
        local_8 = true;
    }
    bool pinned = local_8;
    if (!(pinned)) {
        metal::float3 _e565 = n;
        float _e569 = shadow_narrow(i.world + (_e565 * 2.4), frame, shadow_tex, shadow_smp);
        float _e573 = frame.signs.w;
        sh = metal::mix(_e569, 0.6, _e573);
    }
    float _e576 = sh;
    float _e579 = cloud_shade(i.world.xy, frame, grain_tex, grain_smp);
    sh = _e576 * _e579;
    float wrap = metal::clamp((nl + 0.3) / 1.3, 0.0, 1.0);
    float _e589 = sh;
    float key = (wrap * wrap) * metal::mix(0.3, 1.0, _e589);
    float _e599 = sh;
    float term = (metal::exp((-(nl) * nl) * 14.0) * _e599) * 0.22;
    metal::float3 _e605 = n;
    metal::float4 _e610 = occlusion(i.world.xy + (_e605.xy * 7.0), frame, occl_tex, occl_smp);
    float crowd = 1.0 - ((pinned ? 0.15 : 0.62) * metal::smoothstep(-4.0, 34.0, _e610.w - i.world.z));
    float ao = baked * crowd;
    metal::float4 _e627 = frame.bounce_color;
    metal::float4 _e631 = frame.sky_color;
    float _e634 = n.z;
    metal::float3 sky = metal::mix(_e627.xyz, _e631.xyz, (_e634 * 0.5) + 0.5);
    metal::float3 bounce = ((_e610.xyz * (1.0 - (baked * 0.4))) * 0.5) * ((i.material == 9u) ? (1.0 - night) : 1.0);
    metal::float3 _e656 = base;
    metal::float4 _e659 = frame.sun_color;
    c = _e656 * ((_e659.xyz * (metal::float3(key) + (term * metal::float3(1.0, 0.45, 0.25)))) + ((sky + (bounce * sky)) * ao));
    metal::float3 hv = metal::normalize(l + v_10);
    metal::float3 _e677 = c;
    metal::float4 _e680 = frame.sun_color;
    metal::float3 _e682 = n;
    float _e689 = gloss;
    float _e691 = sh;
    c = _e677 + (((_e680.xyz * metal::pow(metal::max(metal::dot(_e682, hv), 0.0), 22.0)) * _e689) * _e691);
    metal::float3 _e694 = n;
    float fres = metal::pow(1.0 - metal::max(metal::dot(_e694, v_10), 0.0), 3.5);
    metal::float3 _e702 = c;
    metal::float4 _e705 = frame.sky_color;
    c = _e702 + (((_e705.xyz * fres) * 0.16) * ao);
    bool leafy = i.material == 9u;
    if (!(pinned)) {
        local_9 = !(leafy);
    } else {
        local_9 = false;
    }
    bool _e720 = local_9;
    if (_e720) {
        metal::float3 _e721 = c;
        metal::float3 _e722 = base;
        metal::float4 _e725 = frame.street;
        float _e737 = frame.params.w;
        float _e745 = n.z;
        c = _e721 + ((((_e722 * _e725.xyz) * night) * metal::exp(-(metal::max(i.world.z, 0.0)) / metal::mix(24.0, 46.0, _e737))) * (1.0 - (0.7 * metal::abs(_e745))));
    }
    metal::float3 _e753 = c;
    metal::float4 _e756 = frame.sun_color;
    float _e762 = frame.far.w;
    c = _e753 + (((((_e756.xyz * fres) * _e762) * night) * baked) * (leafy ? 0.25 : 1.0));
    if (pinned) {
        metal::float3 _e771 = c;
        metal::float3 _e772 = base;
        float _e776 = frame.signs.x;
        c = _e771 + ((_e772 * _e776) * night);
    }
    metal::float3 _e780 = c;
    metal::float3 _e781 = glow;
    c = _e780 + _e781;
    metal::float3 _e783 = c;
    metal::float3 _e784 = c;
    metal::float3 _e791 = c;
    c = (_e783 * (metal::float3(1.0) + (_e784 * 0.1))) / (metal::float3(1.0) + (_e791 * 0.42));
    metal::float3 _e798 = c;
    c = metal::pow(metal::max(_e798, metal::float3(0.0)), metal::float3(0.45454547)) * 1.06;
    metal::float3 _e807 = c;
    metal::float3 _e814 = c;
    float _e818 = frame.near.w;
    c = metal::max(metal::mix(metal::float3(metal::dot(_e807, metal::float3(0.3, 0.59, 0.11))), _e814, _e818), metal::float3(0.0));
    metal::float3 _e823 = c;
    float grey = metal::dot(_e823, metal::float3(0.3, 0.59, 0.11));
    metal::float3 _e829 = c;
    float _e844 = frame.sky.w;
    c = metal::mix(_e829, metal::float3(grey) * metal::mix(metal::float3(0.92, 0.93, 0.98), metal::float3(0.75, 0.8, 0.95), night), (_e844 * 0.55) * (1.0 - metal::min(1.0, i.mark.w * 4.0)));
    metal::float3 _e857 = c;
    return fs_mainOutput { metal::float4(_e857, 1.0) * i.opacity };
}
