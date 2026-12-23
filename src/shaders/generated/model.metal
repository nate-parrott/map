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
    metal::float4 spot;
    metal::float4 kit;
};
struct Roof {
    metal::float3 base;
    metal::packed_float3 n;
    float sun;
    float ao;
    float glow;
    float gloss;
    char _pad6[4];
};
constant float BUILDING_BASE = 10.0;

float since_front(
    metal::float2 p,
    constant Frame& frame
) {
    metal::float4 _e3 = frame.wave;
    metal::float2 d_1 = p - _e3.xy;
    float wander = (13.0 * metal::sin((d_1.x * 0.021) + (1.3 * metal::sin(d_1.y * 0.013)))) + (11.0 * metal::sin((d_1.y * 0.027) - (d_1.x * 0.011)));
    float _e33 = frame.wave.z;
    float _e40 = frame.wave.w;
    return ((_e33 - metal::length(d_1)) - wander) * _e40;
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
    bool local_32 = {};
    bool local_33 = {};
    bool local_34 = {};
    float code = draw.misc.w;
    if (code <= 0.0) {
        return true;
    }
    float row = metal::floor(code / 16384.0);
    float col = metal::floor((code - (row * 16384.0)) / 128.0);
    metal::float2 q_1 = (p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - metal::float2(col, row);
    if (q_1.x >= 0.0) {
        local_32 = q_1.y >= 0.0;
    } else {
        local_32 = false;
    }
    bool _e35 = local_32;
    if (_e35) {
        local_33 = q_1.x < 1.0;
    } else {
        local_33 = false;
    }
    bool _e42 = local_33;
    if (_e42) {
        local_34 = q_1.y < 1.0;
    } else {
        local_34 = false;
    }
    bool _e49 = local_34;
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
    metal::float3 p_10 = (_e10 * metal::float4(world, 1.0)).xyz;
    float _e18 = shadow_tap(p_10, metal::float2(-1.4, -0.5), frame, shadow_tex, shadow_smp);
    float _e22 = shadow_tap(p_10, metal::float2(0.5, -1.4), frame, shadow_tex, shadow_smp);
    float _e27 = shadow_tap(p_10, metal::float2(1.4, 0.5), frame, shadow_tex, shadow_smp);
    float _e32 = shadow_tap(p_10, metal::float2(-0.5, 1.4), frame, shadow_tex, shadow_smp);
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
    metal::float3 p_11 = (_e17 * metal::float4(world_1, 1.0)).xyz;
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
                    float _e48 = shadow_tap(p_11, metal::float2(_e35 + (_e36 * 0.35), _e40 - (_e41 * 0.35)) * 3.6, frame, shadow_tex, shadow_smp);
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
    float n_3 = metal::mix(a, b, _e48);
    float _e56 = frame.sky.x;
    float _e63 = frame.env.y;
    return 1.0 - (((metal::smoothstep(0.46, 0.72, n_3) * _e56) * 0.13) * (1.0 - _e63));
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
    bool local_35 = {};
    float _e4 = frame.tide.x;
    if (!((_e4 == 0.0))) {
        local_35 = v_1.ipos.w <= 0.0;
    } else {
        local_35 = true;
    }
    bool _e15 = local_35;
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
    bool local_36 = {};
    bool late_1 = metal::floor(v_2.iextra.y) == 5.0;
    float _e18 = frame.params.x;
    if (!(late_1)) {
        local_36 = metal::floor(v_2.iextra.y) == 6.0;
    } else {
        local_36 = true;
    }
    bool _e31 = local_36;
    return _e31 ? metal::mix(metal::fract(v_2.iextra.y), 1.0, metal::smoothstep(late_1 ? 17.0 : 14.0, late_1 ? 18.0 : 15.6, _e18)) : 1.0;
}

metal::float3 model_whole(
    VIn v_3,
    constant Frame& frame,
    constant Draw& draw
) {
    bool local_37 = {};
    metal::float3 p_5 = {};
    metal::float2 xy_3 = {};
    metal::float2 _e1 = standing(v_3, frame, draw);
    bool _e4 = in_part(v_3.ipos.xy, draw);
    if (!(!(_e4))) {
        local_37 = _e1.x <= 0.0;
    } else {
        local_37 = true;
    }
    bool _e13 = local_37;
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
        float r_1 = metal::sin((t_1 * 1.3) + ph) * 0.09;
        float q_2 = metal::sin((t_1 * 0.9) + (ph * 1.7)) * 0.05;
        float _e138 = p_5.x;
        float _e140 = p_5.y;
        float _e142 = p_5.z;
        float _e146 = p_5.z;
        float _e148 = p_5.y;
        float _e152 = p_5.x;
        p_5 = metal::float3(_e138, _e140 - (_e142 * r_1), ((_e146 + (_e148 * r_1)) + (_e152 * q_2)) + ((metal::sin((t_1 * 1.1) + ph) * 0.35) * v_3.idims.w));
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
                    float d_2 = static_cast<float>(v_3.offset.w) / 256.0;
                    float s_2 = (metal::sin(ph) * 0.62) * d_2;
                    metal::float3 _e209 = p_5;
                    float _e218 = draw.size.x;
                    p_5 = _e209 + (((metal::float3(s_2, 0.0, metal::abs(s_2) * 0.22) * _e218) * v_3.idims.w) * metal::step(0.01, metal::abs(d_2)));
                }
            }
        }
    }
    float _e229 = p_5.z;
    p_5.z = _e229 + v_3.iextra.x;
    float c_2 = metal::cos(v_3.ipos.z);
    float s_3 = metal::sin(v_3.ipos.z);
    metal::float2 _e241 = tile_to_world(v_3.ipos.xy, draw);
    float _e243 = p_5.x;
    float _e246 = p_5.y;
    float _e250 = p_5.x;
    float _e253 = p_5.y;
    xy_3 = _e241 + metal::float2((_e243 * c_2) - (_e246 * s_3), (_e250 * s_3) + (_e253 * c_2));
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
    bool local_38 = {};
    float _e4 = frame.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_38 = v_4.idims.z <= 0.0;
    } else {
        local_38 = true;
    }
    bool _e15 = local_38;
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
    bool local_39 = {};
    float _e4 = frame.tide.x;
    if (!((_e4 == 0.0))) {
        local_39 = v_5.idims.z <= 0.0;
    } else {
        local_39 = true;
    }
    bool _e15 = local_39;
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
    float c_3 = metal::cos(v_7.ipos.z);
    float s_4 = metal::sin(v_7.ipos.z);
    return metal::float3((v_7.normal.x * c_3) - (v_7.normal.y * s_4), (v_7.normal.x * s_4) + (v_7.normal.y * c_3), v_7.normal.z);
}

bool is_leafy(
    VIn v_8
) {
    bool local_40 = {};
    bool local_41 = {};
    bool local_42 = {};
    bool local_43 = {};
    bool local_44 = {};
    metal::float3 c_4 = v_8.color.xyz;
    if (!((metal::floor(v_8.iextra.y) == 1.0))) {
        if (v_8.idims.z <= 0.0) {
            local_41 = v_8.anchor.w < 0.004;
        } else {
            local_41 = false;
        }
        bool _e22 = local_41;
        if (_e22) {
            local_42 = v_8.color.w < 0.5;
        } else {
            local_42 = false;
        }
        bool _e30 = local_42;
        if (_e30) {
            local_43 = c_4.y > (c_4.x * 1.12);
        } else {
            local_43 = false;
        }
        bool _e39 = local_43;
        if (_e39) {
            local_44 = c_4.y > (c_4.z * 1.35);
        } else {
            local_44 = false;
        }
        bool _e48 = local_44;
        local_40 = _e48;
    } else {
        local_40 = true;
    }
    bool _e50 = local_40;
    return _e50;
}

metal::float3 model_color(
    VIn v_9
) {
    metal::float3 c_5 = v_9.color.xyz * metal::mix(metal::float3(1.0), v_9.itint.xyz, v_9.color.w);
    return ((c_5 * c_5) * ((c_5 * 0.305306) + metal::float3(0.682171))) + (c_5 * 0.012523);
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

float pane(
    metal::float2 q,
    metal::float2 half_size_1,
    float r
) {
    metal::float2 e = (metal::abs(q) - half_size_1) + metal::float2(r);
    return (metal::length(metal::max(e, metal::float2(0.0))) + metal::min(metal::max(e.x, e.y), 0.0)) - r;
}

metal::float2 through(
    metal::float2 p_8,
    metal::float2 d,
    metal::float2 half_size_2
) {
    metal::float2 k_1 = metal::float2(1.0) / metal::select(d, metal::float2(0.001), metal::abs(d) < metal::float2(0.001));
    metal::float2 a_2 = -(p_8) * k_1;
    metal::float2 b_2 = metal::abs(k_1) * half_size_2;
    return metal::float2(metal::max(a_2.x - b_2.x, a_2.y - b_2.y), metal::min(a_2.x + b_2.x, a_2.y + b_2.y));
}

Roof roof(
    metal::float2 p_9,
    metal::float2 ext,
    float px,
    metal::float3 v_10,
    metal::float3 l,
    float seed,
    metal::float3 wall_1,
    metal::float4 g
) {
    Roof o_2 = {};
    metal::float3 skin = metal::float3(0.44, 0.36, 0.27);
    bool local_45 = {};
    metal::float3 c_1 = {};
    metal::float3 n_1 = metal::float3(0.0, 0.0, 1.0);
    bool local_46 = {};
    metal::float3 n_2 = {};
    o_2.n = metal::float3(0.0, 0.0, 1.0);
    o_2.sun = 1.0;
    o_2.ao = 1.0;
    o_2.glow = 0.0;
    o_2.gloss = 0.0;
    float _e24 = hash(metal::float2(seed, 3.7));
    float near = 1.0 - metal::smoothstep(0.16, 0.7, px);
    if (_e24 > 0.18) {
        skin = metal::float3(0.27, 0.19, 0.15);
    }
    if (_e24 > 0.34) {
        skin = metal::float3(0.7, 0.6, 0.46);
    }
    if (_e24 > 0.46) {
        skin = metal::mix(wall_1, metal::float3(0.52, 0.25, 0.13), 0.22);
    }
    metal::float3 _e56 = skin;
    o_2.base = metal::mix(wall_1, _e56, 0.7 * near);
    float fade = 1.0 - metal::smoothstep(0.22, 0.5, px);
    if (fade <= 0.0) {
        Roof _e67 = o_2;
        return _e67;
    }
    metal::float3 far_out = o_2.base;
    metal::float2 inner = ext - metal::float2(0.25);
    metal::float2 look = -(v_10.xy) / metal::float2(metal::max(v_10.z, 0.3));
    metal::float2 sun = l.xy / metal::float2(metal::max(l.z, 0.3));
    metal::float2 q_3 = p_9 + (look * 0.7);
    float rim = metal::max(metal::abs(p_9.x) - inner.x, metal::abs(p_9.y) - inner.y);
    float past = metal::max(metal::abs(q_3.x) - inner.x, metal::abs(q_3.y) - inner.y);
    float along = metal::step(ext.x, ext.y);
    metal::float2 u_3 = (along > 0.5) ? q_3.yx : q_3;
    metal::float2 eu = (along > 0.5) ? inner.yx : inner;
    float strips = metal::max(1.0, metal::rint(eu.y / 1.1));
    float w_2 = (((u_3.y / eu.y) * 0.5) + 0.5) * strips;
    float seam = ((metal::abs(metal::fract(w_2 + 0.5) - 0.5) * 2.0) * eu.y) / strips;
    float _e148 = hash(metal::float2(metal::floor(w_2), seed));
    float lap = metal::floor((u_3.x / 4.5) + (_e148 * 3.0));
    metal::float3 _e154 = o_2.base;
    float _e158 = hash(metal::float2(lap + seed, metal::floor(w_2)));
    o_2.base = _e154 * ((0.93 + (0.13 * _e158)) + ((g.x - 0.5) * 0.35));
    metal::float3 _e171 = o_2.base;
    o_2.base = _e171 * (1.0 - ((0.22 * (1.0 - metal::smoothstep(0.03, 0.05 + px, seam))) * metal::clamp(0.12 / px, 0.0, 1.0)));
    metal::float2 thrown = q_3 + (sun * 0.7);
    o_2.sun = 1.0 - metal::smoothstep(-(px), px, metal::max(metal::abs(thrown.x) - inner.x, metal::abs(thrown.y) - inner.y));
    o_2.ao = metal::mix(0.66, 1.0, metal::smoothstep(0.0, 1.1, -(past)));
    metal::float2 cells = metal::max(metal::float2(1.0), metal::floor(inner / metal::float2(2.6)));
    metal::float2 size = (inner * 2.0) / cells;
    metal::float2 mid = p_9 + ((look * 0.7) * 0.5);
    metal::float2 cell = metal::clamp(metal::floor((((mid / inner) * 0.5) + metal::float2(0.5)) * cells), metal::float2(0.0), cells - metal::float2(1.0));
    float _e247 = hash((cell * 1.7) + metal::float2(seed * 0.61));
    if (_e247 > 0.42) {
        local_45 = metal::min(size.x, size.y) > 3.2;
    } else {
        local_45 = false;
    }
    bool _e258 = local_45;
    if (_e258) {
        float _e266 = hash((cell.yx * 2.3) + metal::float2(seed * 1.13));
        float k3_ = metal::fract(_e266 * 17.0);
        bool skylight = _e247 > 0.8;
        metal::float2 hs = skylight ? metal::float2(0.55 + (0.25 * _e266), 0.9 + (0.35 * k3_)) : metal::float2(0.45 + (0.35 * _e266), 0.45 + (0.3 * k3_));
        float tall_1 = skylight ? 0.28 : 0.62;
        metal::float2 at = (((((cell + metal::float2(0.5)) / cells) * 2.0) - metal::float2(1.0)) * inner) + ((metal::float2(_e266, k3_) - metal::float2(0.5)) * metal::max((size - (hs * 2.0)) - metal::float2(1.7), metal::float2(0.0)));
        metal::float2 _e320 = through(q_3 - at, sun, hs);
        float _e322 = o_2.sun;
        o_2.sun = _e322 * (1.0 - metal::clamp((metal::min(_e320.y, tall_1) - metal::max(_e320.x, 0.0)) / (0.08 + px), 0.0, 1.0));
        float _e339 = o_2.ao;
        o_2.ao = _e339 * metal::mix(0.72, 1.0, metal::smoothstep(0.0, 0.5, metal::max(metal::abs(q_3.x - at.x) - hs.x, metal::abs(q_3.y - at.y) - hs.y)));
        metal::float2 _e361 = through(p_9 - at, look, hs);
        float into = metal::max(_e361.x, 0.7 - tall_1);
        float cover = metal::clamp((metal::min(_e361.y, 0.7) - into) / (px * 1.4), 0.0, 1.0);
        if (cover > 0.0) {
            metal::float2 t_2 = (p_9 - at) + (look * into);
            bool top = _e361.x < (0.7 - tall_1);
            c_1 = metal::mix(metal::float3(0.62, 0.6, 0.56), metal::float3(0.5, 0.4, 0.32), metal::step(0.6, k3_));
            if (top) {
                float edge = metal::max(metal::abs(t_2.x) - hs.x, metal::abs(t_2.y) - hs.y);
                if (skylight) {
                    float glass_1 = metal::smoothstep(0.0, px, -(edge) - 0.1) * metal::smoothstep(0.0, px, metal::abs(t_2.y) - 0.04);
                    c_1 = metal::mix(metal::float3(0.72, 0.68, 0.6), metal::float3(0.16, 0.27, 0.34), glass_1);
                    o_2.glow = (glass_1 * metal::step(0.45, _e266)) * cover;
                    o_2.gloss = (glass_1 * 0.5) * cover;
                } else {
                    float fan = metal::length(t_2) - (metal::min(hs.x, hs.y) * 0.68);
                    metal::float3 _e445 = c_1;
                    c_1 = _e445 * (1.0 - ((0.55 * metal::smoothstep(px, -(px), fan)) * metal::smoothstep(-(px), px, metal::abs(fan + 0.13) - 0.03)));
                }
            } else {
                metal::float2 gap = metal::abs(metal::abs(t_2) - hs);
                if (gap.x < gap.y) {
                    n_1 = metal::float3(metal::sign(t_2.x), 0.0, 0.0);
                } else {
                    n_1 = metal::float3(0.0, metal::sign(t_2.y), 0.0);
                }
                metal::float3 _e477 = c_1;
                c_1 = _e477 * 0.85;
            }
            metal::float3 _e482 = o_2.base;
            metal::float3 _e483 = c_1;
            o_2.base = metal::mix(_e482, _e483, cover);
            metal::float3 _e487 = o_2.n;
            metal::float3 _e488 = n_1;
            o_2.n = metal::normalize(metal::mix(_e487, _e488, cover));
            float _e493 = o_2.sun;
            o_2.sun = metal::mix(_e493, 1.0, cover);
            float _e498 = o_2.ao;
            o_2.ao = metal::mix(_e498, 0.95, cover);
        }
    }
    float inside = metal::smoothstep(-(px), px, past);
    if (past > -(px)) {
        local_46 = rim < px;
    } else {
        local_46 = false;
    }
    bool _e509 = local_46;
    if (_e509) {
        n_2 = metal::float3(0.0, -(metal::sign(q_3.y)), 0.0);
        if ((metal::abs(q_3.x) - inner.x) > (metal::abs(q_3.y) - inner.y)) {
            n_2 = metal::float3(-(metal::sign(q_3.x)), 0.0, 0.0);
        }
        metal::float3 _e534 = o_2.base;
        o_2.base = metal::mix(_e534, wall_1 * 0.9, inside);
        metal::float3 _e540 = o_2.n;
        metal::float3 _e541 = n_2;
        o_2.n = metal::normalize(metal::mix(_e540, _e541, inside));
        float _e546 = o_2.sun;
        o_2.sun = metal::mix(_e546, 1.0, inside);
        float _e551 = o_2.ao;
        o_2.ao = metal::mix(_e551, 0.8, inside);
        float _e555 = o_2.glow;
        o_2.glow = _e555 * (1.0 - inside);
    }
    float coping = metal::smoothstep(-(px), px, rim);
    metal::float3 _e563 = o_2.base;
    o_2.base = metal::mix(metal::mix(_e563, metal::mix(wall_1, metal::float3(0.8, 0.7, 0.56), 0.35), coping), far_out, 1.0 - fade);
    metal::float3 _e576 = o_2.n;
    o_2.n = metal::normalize(metal::mix(_e576, metal::float3(0.0, 0.0, 1.0), metal::max(coping, 1.0 - fade)));
    float _e588 = o_2.sun;
    o_2.sun = metal::mix(_e588, 1.0, metal::max(coping, 1.0 - fade));
    float _e596 = o_2.ao;
    o_2.ao = metal::mix(_e596, 1.0, metal::max(coping, 1.0 - fade));
    float _e603 = o_2.glow;
    o_2.glow = _e603 * ((1.0 - coping) * fade);
    Roof _e608 = o_2;
    return _e608;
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
    metal::float4 spot [[user(loc9), center_perspective]];
    metal::float4 kit [[user(loc10), flat]];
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
    bool local_4 = {};
    bool local_5 = {};
    bool local_6 = {};
    bool local_7 = {};
    bool local_8 = {};
    bool local_9 = {};
    bool local_10 = {};
    bool local_11 = {};
    bool local_12 = {};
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
    metal::float2 spot = ((v.anchor.xy * v.idims.xy) * 0.5) + ((static_cast<metal::float2>(v.offset.xy) / metal::float2(256.0)) * v.idims.w);
    o.spot = metal::float4(spot, metal::abs(spot));
    uint _e201 = o.material;
    if (_e201 == 0u) {
        local_4 = v.idims.z > 0.0;
    } else {
        local_4 = false;
    }
    bool _e211 = local_4;
    if (_e211) {
        local_5 = v.anchor.z > 0.99;
    } else {
        local_5 = false;
    }
    bool _e219 = local_5;
    if (_e219) {
        local_6 = v.color.w > 0.12;
    } else {
        local_6 = false;
    }
    bool _e227 = local_6;
    if (_e227) {
        local_7 = v.iparams.x < 253u;
    } else {
        local_7 = false;
    }
    bool flat_top = local_7;
    if (!((v.color.w > 0.8))) {
        if (v.color.w < 0.45) {
            if (!((v.offset.z == 51))) {
                local_10 = v.offset.z == 77;
            } else {
                local_10 = true;
            }
            bool _e261 = local_10;
            local_9 = _e261;
        } else {
            local_9 = false;
        }
        bool _e263 = local_9;
        local_8 = _e263;
    } else {
        local_8 = true;
    }
    bool _e265 = local_8;
    if (!(_e265)) {
        local_11 = v.offset.z == 102;
    } else {
        local_11 = true;
    }
    bool deck = local_11;
    if (v.idims.z > 0.0) {
        local_12 = v.iparams.x < 253u;
    } else {
        local_12 = false;
    }
    bool _e297 = local_12;
    float _e303 = draw.size.x;
    o.kit = metal::float4(flat_top ? (deck ? 1.0 : 0.5) : 0.0, v.ipos.z, _e297 ? static_cast<float>(v.iparams.z) : 0.0, _e303 * v.idims.w);
    metal::float2 _e309 = uv;
    o.uv = _e309;
    o.seed = static_cast<float>(v.iparams.w);
    if (v.iparams.x >= 253u) {
        if (v.iparams.x == 255u) {
            o.seed = -1.0;
        } else {
            float _e325 = o.seed;
            o.seed = _e325 + 1000.0;
        }
        metal::float4x4 _e330 = frame.view_proj;
        metal::float4 _e333 = frame.eye;
        metal::float4 toward = _e330 * metal::float4(raised + (metal::normalize(_e333.xyz - raised) * ((v.iparams.x == 255u) ? 110.0 : ((v.iparams.x == 254u) ? 46.0 : 4.0))), 1.0);
        float _e362 = o.pos.w;
        o.pos.z = (toward.z / toward.w) * _e362;
    }
    VOut _e364 = o;
    const auto _tmp = _e364;
    return vs_mainOutput { _tmp.pos, _tmp.world, _tmp.normal, _tmp.color, _tmp.uv, _tmp.material, _tmp.seed, _tmp.mark, _tmp.opacity, _tmp.cut, _tmp.spot, _tmp.kit };
}


struct fs_mainInput {
    metal::float3 world_2 [[user(loc0), center_perspective]];
    metal::float3 normal [[user(loc1), center_perspective]];
    metal::float4 color [[user(loc2), center_perspective]];
    metal::float2 uv_1 [[user(loc3), center_perspective]];
    uint material [[user(loc4), flat]];
    float seed_1 [[user(loc5), flat]];
    metal::float4 mark [[user(loc6), flat]];
    float opacity [[user(loc8), flat]];
    metal::float2 cut [[user(loc7), center_perspective]];
    metal::float4 spot [[user(loc9), center_perspective]];
    metal::float4 kit [[user(loc10), flat]];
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
    const VOut i = { pos, varyings_1.world_2, varyings_1.normal, varyings_1.color, varyings_1.uv_1, varyings_1.material, varyings_1.seed_1, varyings_1.mark, varyings_1.opacity, {}, varyings_1.cut, varyings_1.spot, varyings_1.kit };
    metal::float3 n = {};
    metal::float3 base = {};
    bool local_13 = {};
    float gloss = 0.1;
    metal::float3 glow = metal::float3(0.0);
    float local_sun = 1.0;
    float local_ao = 1.0;
    bool local_14 = {};
    bool local_15 = {};
    bool local_16 = {};
    bool local_17 = {};
    bool local_18 = {};
    bool local_19 = {};
    bool local_20 = {};
    bool local_21 = {};
    bool local_22 = {};
    metal::float2 half_size = {};
    float sheen = 0.5;
    bool local_23 = {};
    metal::float3 glass = {};
    metal::float3 wall = {};
    bool local_24 = {};
    bool local_25 = {};
    bool local_26 = {};
    bool local_27 = {};
    metal::float3 cc = {};
    bool local_28 = {};
    bool local_29 = {};
    float sh = 1.0;
    bool local_30 = {};
    metal::float3 c = {};
    bool local_31 = {};
    n = metal::normalize(i.normal);
    metal::float4 _e6 = frame.eye;
    metal::float3 v_11 = metal::normalize(_e6.xyz - i.world);
    base = i.color.xyz;
    if (i.cut.x > 0.999) {
        local_13 = i.cut.y < 0.02;
    } else {
        local_13 = false;
    }
    bool sliced = local_13;
    if (sliced) {
        n = metal::float3(0.0, 0.0, 1.0);
        base = metal::mix(i.mark.xyz * i.mark.xyz, metal::float3(0.66, 0.52, 0.38), 0.62);
    }
    float baked = sliced ? 1.0 : i.color.w;
    float night = frame.env.y;
    metal::float2 fw = metal::fwidth(i.uv);
    metal::float4 bend = metal::fwidth(i.spot);
    metal::float4 _e72 = grain((i.world.xy * 1.6) + metal::float2(i.world.z * 1.1, i.world.z * 1.7), frame, grain_tex, grain_smp);
    metal::float4 _e75 = frame.sun_dir;
    metal::float3 l_1 = _e75.xyz;
    bool bent = (bend.z + bend.w) > (metal::max(bend.x, bend.y) * 0.02);
    if (i.kit.x > 0.0) {
        local_14 = !(sliced);
    } else {
        local_14 = false;
    }
    bool _e98 = local_14;
    if (_e98) {
        float _e102 = n.z;
        local_15 = _e102 > 0.9;
    } else {
        local_15 = false;
    }
    bool _e106 = local_15;
    if (_e106) {
        if (!((i.kit.x > 0.6))) {
            if (!(bent)) {
                local_18 = metal::min(i.spot.z, i.spot.w) > 2.6;
            } else {
                local_18 = false;
            }
            bool _e127 = local_18;
            local_17 = _e127;
        } else {
            local_17 = true;
        }
        bool _e129 = local_17;
        local_16 = _e129;
    } else {
        local_16 = false;
    }
    bool _e131 = local_16;
    if (_e131) {
        float c_6 = metal::cos(i.kit.y);
        float s_5 = metal::sin(i.kit.y);
        float px_1 = metal::max(metal::max(bend.x, bend.y), 0.001);
        metal::float2 ext_1 = bent ? metal::float2(400.0) : i.spot.zw;
        metal::float3 _e175 = base;
        Roof _e176 = roof(i.spot.xy, ext_1, px_1, metal::float3((v_11.x * c_6) + (v_11.y * s_5), (v_11.y * c_6) - (v_11.x * s_5), v_11.z), metal::float3((l_1.x * c_6) + (l_1.y * s_5), (l_1.y * c_6) - (l_1.x * s_5), l_1.z), i.seed, _e175, _e72);
        float _e178 = n.z;
        float top_1 = metal::smoothstep(0.985, 0.999, _e178);
        metal::float3 _e182 = base;
        base = metal::mix(metal::mix(_e182, metal::float3(0.8, 0.7, 0.56), 0.3), _e176.base, top_1);
        metal::float3 _e191 = n;
        n = metal::normalize(metal::mix(_e191, metal::float3((_e176.n[0] * c_6) - (_e176.n[1] * s_5), (_e176.n[0] * s_5) + (_e176.n[1] * c_6), _e176.n[2]), top_1));
        local_sun = metal::mix(1.0, _e176.sun, top_1);
        local_ao = metal::mix(1.0, _e176.ao, top_1);
        metal::float3 _e217 = glow;
        metal::float4 _e220 = frame.lamp_a;
        float _e229 = frame.lamp_b.w;
        glow = _e217 + (((((_e220.xyz * _e176.glow) * top_1) * night) * _e229) * 0.8);
        float _e234 = gloss;
        gloss = _e234 + (_e176.gloss * top_1);
    }
    if (i.material >= 1u) {
        local_19 = i.material <= 4u;
    } else {
        local_19 = false;
    }
    bool _e247 = local_19;
    if (_e247) {
        local_20 = !(sliced);
    } else {
        local_20 = false;
    }
    bool _e252 = local_20;
    if (_e252) {
        bool curtain = i.material == 4u;
        metal::float2 cell_1 = metal::floor(i.uv);
        metal::float2 q_4 = metal::fract(i.uv) - metal::float2(0.5, 0.48);
        if (i.kit.z > 3.5) {
            local_21 = cell_1.y < 0.5;
        } else {
            local_21 = false;
        }
        bool _e274 = local_21;
        if (_e274) {
            local_22 = i.material <= 2u;
        } else {
            local_22 = false;
        }
        bool street = local_22;
        half_size = street ? metal::float2(0.37, 0.36) : metal::float2(0.27, 0.31);
        if (curtain) {
            half_size = metal::float2(0.44, 0.44);
        }
        float r_2 = curtain ? 0.03 : 0.07;
        float px_2 = metal::max(metal::max(fw.x, fw.y), 0.0001);
        float sharp = 1.0 - metal::smoothstep(0.35, 0.75, px_2);
        float _e311 = hash(cell_1 + metal::float2(i.seed * 3.1));
        float h2_ = metal::fract(_e311 * 91.7);
        float h3_ = metal::fract(_e311 * 37.3);
        metal::float3 _e319 = n;
        metal::float3 back = metal::reflect(-(v_11), _e319);
        if (!(curtain)) {
            local_23 = px_2 < 0.3;
        } else {
            local_23 = true;
        }
        bool _e329 = local_23;
        if (_e329) {
            metal::float4 _e347 = grain_tex.sample(grain_smp, ((i.uv * metal::float2(0.021, 0.027)) + (back.xy * 0.22)) + metal::float2(i.seed * 0.37), metal::level(1.0));
            sheen = metal::mix(_e347.x, 0.5, curtain ? 0.0 : metal::smoothstep(0.2, 0.3, px_2));
        }
        if (curtain) {
            float up = metal::clamp(i.uv.y / metal::max(i.kit.z, 6.0), 0.0, 1.0);
            float _e382 = sheen;
            glass = metal::mix(metal::float3(0.1, 0.22, 0.3), metal::float3(0.42, 0.62, 0.72), metal::clamp(((up * 0.55) + ((_e311 - 0.5) * 0.28)) + (metal::smoothstep(0.4, 0.66, _e382) * 0.55), 0.0, 1.0));
            metal::float3 _e393 = glass;
            metal::float3 _e394 = base;
            glass = metal::mix(_e393, _e394, 0.22);
        } else {
            float _e410 = sheen;
            glass = metal::mix(metal::float3(0.06, 0.1, 0.14), metal::float3(0.24, 0.36, 0.44), metal::clamp(((q_4.y * 0.9) + 0.35) + ((_e410 - 0.5) * 1.2), 0.0, 1.0));
        }
        if (!(curtain)) {
            metal::float3 _e421 = glass;
            glass = metal::mix(_e421, metal::float3(0.95, 0.6, 0.2), metal::step(0.88, _e311) * 0.65);
        }
        float _e434 = hash(metal::float2(i.seed, 4.7));
        float first = (0.6 * _e434) + (0.15 * h2_);
        float dusk = metal::smoothstep(first, first + 0.25, night);
        float _e446 = frame.lamp_a.w;
        float lit = metal::step(1.0 - (_e446 * (curtain ? 0.71 : 1.0)), _e311) * dusk;
        float cover_1 = curtain ? 0.7 : 0.3;
        metal::float4 _e460 = frame.lamp_a;
        metal::float4 _e464 = frame.lamp_b;
        metal::float3 lamp = metal::mix(_e460.xyz, _e464.xyz, metal::fract(_e311 * 7.3));
        metal::float3 shell = base;
        metal::float3 _e471 = glass;
        metal::float3 average = metal::mix(shell, _e471, cover_1);
        if (sharp > 0.0) {
            wall = shell;
            float near_1 = 1.0 - metal::smoothstep(0.02, 0.06, px_2);
            if (!(curtain)) {
                if (street) {
                    metal::float3 _e482 = wall;
                    wall = metal::mix(_e482, metal::float3(0.8, 0.7, 0.55), 0.32);
                }
                if (i.kit.z > 3.5) {
                    local_24 = cell_1.y < 1.5;
                } else {
                    local_24 = false;
                }
                bool _e507 = local_24;
                if (_e507) {
                    local_25 = i.uv.y < 1.5;
                } else {
                    local_25 = false;
                }
                bool _e515 = local_25;
                if (_e515) {
                    local_26 = i.uv.y > 0.5;
                } else {
                    local_26 = false;
                }
                bool _e523 = local_26;
                float ledge = metal::abs(metal::fract(i.uv.y + 0.5) - 0.5) - (_e523 ? 0.05 : 0.022);
                metal::float3 _e528 = wall;
                wall = _e528 * (1.0 + (metal::smoothstep(px_2, -(px_2), ledge) * 0.1));
                metal::float2 bpx = metal::float2(fw.x * 6.0, fw.y * 9.0);
                float show = near_1 * (1.0 - metal::smoothstep(0.18, 0.45, metal::max(bpx.x, bpx.y)));
                if (show > 0.0) {
                    metal::float2 brick = i.uv * metal::float2(6.0, 9.0);
                    float course = metal::floor(brick.y);
                    float shove = brick.x + ((0.5 * metal::fract(course * 0.5)) * 2.0);
                    metal::float2 bond = metal::float2(metal::fract(shove), metal::fract(brick.y));
                    float joint = metal::max(metal::smoothstep(0.03 + bpx.x, 0.03, metal::min(bond.x, 1.0 - bond.x)), metal::smoothstep(0.06 + bpx.y, 0.06, metal::min(bond.y, 1.0 - bond.y)));
                    metal::float3 _e595 = wall;
                    float _e598 = hash(metal::float2(metal::floor(shove), course));
                    wall = _e595 * (1.0 + (show * ((0.1 * (_e598 - 0.5)) - (0.13 * joint))));
                }
            }
            metal::float3 side = metal::normalize(metal::float3(-(i.normal.y), i.normal.x, 0.00001));
            metal::float3 _e618 = n;
            float vn = metal::max(metal::dot(v_11, _e618), 0.22);
            metal::float3 _e622 = n;
            float ln = metal::dot(l_1, _e622);
            float sink = (curtain ? 0.025 : 0.1) * (1.0 - metal::smoothstep(0.1, 0.28, px_2));
            metal::float2 p_12 = q_4 - (metal::clamp(metal::float2(metal::dot(v_11, side), v_11.z * 0.8) / metal::float2(vn), metal::float2(-1.5), metal::float2(1.5)) * sink);
            metal::float2 _e647 = half_size;
            float _e648 = pane(q_4, _e647, r_2);
            float inside_1 = metal::smoothstep(px_2 * 0.6, -(px_2) * 0.6, _e648);
            metal::float2 _e660 = half_size;
            float _e661 = pane(p_12, _e660, r_2);
            float clear = inside_1 * metal::smoothstep(px_2 * 0.6, -(px_2) * 0.6, _e661);
            metal::float2 _e684 = half_size;
            float _e685 = pane(p_12 + ((metal::float2(metal::dot(l_1, side), l_1.z * 0.8) / metal::float2(metal::max(ln, 0.25))) * sink), _e684, r_2);
            float sun_1 = metal::smoothstep((px_2 * 0.6) + 0.02, (-(px_2) * 0.6) - 0.02, _e685) * metal::step(0.0, ln);
            if (!(curtain)) {
                float trim = metal::smoothstep(px_2 * 0.6, -(px_2) * 0.6, _e648 - 0.07) - inside_1;
                metal::float3 _e700 = wall;
                wall = metal::mix(_e700, metal::mix(shell, metal::float3(0.92, 0.86, 0.76), 0.6), trim * 0.75);
                float _e711 = half_size.y;
                float _e718 = half_size.x;
                float _e724 = pane(q_4 + metal::float2(0.0, _e711 + 0.055), metal::float2(_e718 + 0.07, 0.035), 0.02);
                metal::float3 _e725 = wall;
                wall = metal::mix(_e725, metal::mix(shell, metal::float3(0.95, 0.88, 0.76), 0.7), metal::smoothstep(px_2 * 0.6, -(px_2) * 0.6, _e724));
                float _e744 = half_size.y;
                float _e750 = half_size.y;
                float blind = (metal::step(0.42, h2_) * metal::smoothstep(-(px_2), px_2, p_12.y - (_e744 - ((((0.08 + (0.5 * h3_)) * _e750) * 2.0) * metal::step(0.42, h2_))))) * (street ? 0.0 : 1.0);
                metal::float3 _e765 = glass;
                glass = metal::mix(_e765, metal::mix(metal::float3(0.78, 0.7, 0.58), metal::float3(0.62, 0.5, 0.42), metal::step(0.7, h3_)), blind * 0.72);
                if (!(street)) {
                    local_27 = h3_ > 0.5;
                } else {
                    local_27 = true;
                }
                bool _e792 = local_27;
                float bar = metal::min(metal::abs(p_12.y - 0.01), _e792 ? metal::abs(p_12.x) : 10.0);
                metal::float3 _e796 = glass;
                glass = metal::mix(_e796, metal::float3(0.7, 0.63, 0.53), (metal::smoothstep(px_2 * 0.6, -(px_2) * 0.6, bar - 0.014) * 0.75) * (1.0 - metal::smoothstep(0.05, 0.12, px_2)));
                metal::float3 _e818 = glow;
                float _e824 = frame.lamp_b.w;
                glow = _e818 + ((((((lamp * lit) * clear) * _e824) * (1.0 - (0.35 * blind))) * sharp) * (0.85 + (0.7 * (0.5 - metal::clamp(metal::length(p_12 - metal::float2(0.0, 0.12)) * 1.6, 0.0, 1.0)))));
            } else {
                metal::float3 _e850 = glass;
                metal::float3 _e851 = base;
                glass = metal::mix(_e850, _e851 * 0.42, metal::smoothstep(px_2, -(px_2), metal::abs(p_12.y + 0.36) - 0.05) * 0.5);
                metal::float3 _e865 = glow;
                float _e871 = frame.lamp_b.w;
                glow = _e865 + (((((lamp * lit) * clear) * _e871) * sharp) * (0.8 + (0.4 * h2_)));
                metal::float3 _e880 = base;
                wall = metal::mix(_e880, metal::float3(0.86, 0.88, 0.86), 0.35);
            }
            float _e895 = half_size.y;
            metal::float3 reveal = shell * metal::mix(0.5, 1.0, metal::smoothstep(0.12, -0.12, p_12.y - q_4.y) * metal::step(p_12.y, -(_e895) + r_2));
            metal::float3 _e904 = glass;
            glass = _e904 * metal::mix(1.0, metal::mix(0.55, 1.0, sun_1), 1.0 - night);
            metal::float3 _e913 = wall;
            metal::float3 _e914 = glass;
            wall = metal::mix(_e913, metal::mix(reveal, _e914, clear), inside_1);
            metal::float3 _e917 = wall;
            base = metal::mix(average, _e917, sharp);
            float _e919 = gloss;
            gloss = metal::mix(_e919, 0.6, clear * sharp);
            metal::float3 _e923 = n;
            n = metal::normalize(_e923 + (((metal::float3(0.0, 0.0, 0.1) + ((side * (h2_ - 0.5)) * (curtain ? 0.05 : 0.0))) * inside_1) * sharp));
            metal::float3 _e940 = n;
            float fr = metal::pow(1.0 - metal::max(metal::dot(_e940, v_11), 0.0), 3.0);
            metal::float3 _e948 = glow;
            metal::float4 _e951 = frame.sky_color;
            glow = _e948 + (((((_e951.xyz * clear) * sharp) * (1.0 - night)) * fr) * (curtain ? 0.28 : 0.12));
        } else {
            base = average;
        }
        metal::float3 _e964 = glow;
        float _e972 = frame.lamp_b.w;
        glow = _e964 + (((((lamp * dusk) * cover_1) * 0.29) * _e972) * (1.0 - sharp));
        if (i.kit.z > 0.0) {
            metal::float3 _e982 = base;
            base = _e982 * metal::mix(0.8, 1.0, metal::smoothstep(0.0, 3.2 * i.kit.w, i.world.z));
        }
    }
    if (i.material == 8u) {
        metal::float3 _e998 = n;
        metal::float4 _e1001 = frame.sun_dir;
        float soft = 0.5 + (0.5 * metal::dot(_e998, metal::normalize(_e1001.xyz + metal::float3(0.0, 0.0, 0.25))));
        metal::float3 _e1014 = n;
        float rim_1 = metal::pow(1.0 - metal::max(metal::dot(_e1014, v_11), 0.0), 2.5);
        metal::float3 lo = metal::mix(metal::float3(0.7, 0.74, 0.86), metal::float3(0.16, 0.19, 0.32), night);
        metal::float3 hi = metal::mix(metal::float3(1.0, 0.99, 0.965), metal::float3(0.42, 0.46, 0.62), night);
        metal::float4 _e1057 = frame.sun_color;
        cc = metal::mix(lo, hi, (metal::smoothstep(0.05, 0.95, soft) * metal::mix(0.62, 1.0, i.color.w)) + (rim_1 * 0.22)) * metal::mix(metal::float3(1.0), metal::normalize(_e1057.xyz + metal::float3(0.6)) * 1.73, 0.3);
        metal::float3 _e1069 = cc;
        float _e1073 = frame.fall.x;
        cc = _e1069 * (1.0 - (_e1073 * 0.18));
        metal::float3 _e1079 = cc;
        return fs_mainOutput { metal::float4(_e1079, 1.0) * i.opacity };
    }
    if (i.cut.x > 0.0) {
        local_28 = !(sliced);
    } else {
        local_28 = false;
    }
    bool _e1092 = local_28;
    if (_e1092) {
        float _e1098 = frame.viewport.z;
        float fade_1 = i.cut.x * metal::smoothstep(_e1098 * 0.45, 0.0, i.cut.y);
        metal::float3 _e1106 = base;
        base = metal::mix(_e1106, metal::float3(0.74, 0.6, 0.45), fade_1 * 0.65);
        metal::float3 _e1114 = glow;
        glow = _e1114 * (1.0 - fade_1);
        float _e1118 = gloss;
        gloss = _e1118 * (1.0 - fade_1);
    }
    metal::float3 _e1122 = n;
    n = metal::normalize(_e1122 + (metal::float3(_e72.zw - metal::float2(0.5), (_e72.x - 0.5) * 0.5) * 0.2));
    metal::float3 _e1137 = base;
    base = _e1137 * (0.95 + (_e72.y * 0.1));
    if (i.material == 7u) {
        metal::float3 _e1147 = glow;
        metal::float3 _e1148 = base;
        glow = _e1147 + (_e1148 * ((night * 1.5) + 0.12));
    }
    float _e1158 = frame.env.w;
    float _e1160 = n.z;
    float snow = (_e1158 * metal::smoothstep(0.35, 0.75, _e1160 + ((_e72.x - 0.5) * 0.5))) * metal::step(0.0, i.seed);
    metal::float3 _e1175 = base;
    base = metal::mix(_e1175, metal::float3(0.9, 0.93, 0.97), snow);
    metal::float3 _e1181 = base;
    float _e1185 = frame.env.z;
    base = _e1181 * (1.0 - (_e1185 * 0.22));
    float _e1191 = gloss;
    float _e1195 = frame.env.z;
    gloss = _e1191 + (_e1195 * 0.35);
    metal::float3 _e1199 = base;
    base = metal::mix(_e1199, i.mark.xyz * i.mark.xyz, i.mark.w * 0.62);
    metal::float3 _e1210 = glow;
    glow = _e1210 + (((i.mark.xyz * i.mark.xyz) * i.mark.w) * 0.16);
    metal::float3 _e1222 = n;
    float nl = metal::dot(_e1222, l_1);
    if (!((i.seed < 0.0))) {
        local_29 = i.seed >= 1000.0;
    } else {
        local_29 = true;
    }
    bool pinned = local_29;
    if (!(pinned)) {
        local_30 = nl > -0.45;
    } else {
        local_30 = false;
    }
    bool _e1243 = local_30;
    if (_e1243) {
        metal::float3 _e1245 = n;
        float _e1249 = shadow_narrow(i.world + (_e1245 * 2.4), frame, shadow_tex, shadow_smp);
        float _e1253 = frame.signs.w;
        sh = metal::mix(_e1249, 0.6, _e1253);
    }
    float _e1256 = sh;
    float _e1259 = cloud_shade(i.world.xy, frame, grain_tex, grain_smp);
    float _e1260 = local_sun;
    sh = _e1256 * (_e1259 * _e1260);
    float wrap = metal::clamp((nl + 0.3) / 1.3, 0.0, 1.0);
    float _e1271 = sh;
    float key = (wrap * wrap) * metal::mix(0.3, 1.0, _e1271);
    float _e1281 = sh;
    float term = (metal::exp((-(nl) * nl) * 14.0) * _e1281) * 0.22;
    metal::float3 _e1287 = n;
    metal::float4 _e1292 = occlusion(i.world.xy + (_e1287.xy * 7.0), frame, occl_tex, occl_smp);
    float crowd = 1.0 - ((pinned ? 0.15 : 0.62) * metal::smoothstep(-4.0, 34.0, _e1292.w - i.world.z));
    float _e1307 = local_ao;
    float ao = (baked * crowd) * _e1307;
    metal::float4 _e1311 = frame.bounce_color;
    metal::float4 _e1315 = frame.sky_color;
    float _e1318 = n.z;
    metal::float3 sky = metal::mix(_e1311.xyz, _e1315.xyz, (_e1318 * 0.5) + 0.5);
    metal::float3 bounce = ((_e1292.xyz * (1.0 - (baked * 0.4))) * 0.5) * ((i.material == 9u) ? (1.0 - night) : 1.0);
    metal::float3 _e1340 = base;
    metal::float4 _e1343 = frame.sun_color;
    c = _e1340 * ((_e1343.xyz * (metal::float3(key) + (term * metal::float3(1.0, 0.45, 0.25)))) + ((sky + (bounce * sky)) * ao));
    metal::float3 hv = metal::normalize(l_1 + v_11);
    metal::float3 _e1361 = c;
    metal::float4 _e1364 = frame.sun_color;
    metal::float3 _e1366 = n;
    float _e1373 = gloss;
    float _e1375 = sh;
    c = _e1361 + (((_e1364.xyz * metal::pow(metal::max(metal::dot(_e1366, hv), 0.0), 22.0)) * _e1373) * _e1375);
    metal::float3 _e1378 = n;
    float fres = metal::pow(1.0 - metal::max(metal::dot(_e1378, v_11), 0.0), 3.5);
    metal::float3 _e1386 = c;
    metal::float4 _e1389 = frame.sky_color;
    c = _e1386 + (((_e1389.xyz * fres) * 0.16) * ao);
    bool leafy = i.material == 9u;
    if (!(pinned)) {
        local_31 = !(leafy);
    } else {
        local_31 = false;
    }
    bool _e1404 = local_31;
    if (_e1404) {
        metal::float3 _e1405 = c;
        metal::float3 _e1406 = base;
        metal::float4 _e1409 = frame.street;
        float _e1421 = frame.params.w;
        float _e1429 = n.z;
        c = _e1405 + ((((_e1406 * _e1409.xyz) * night) * metal::exp(-(metal::max(i.world.z, 0.0)) / metal::mix(24.0, 46.0, _e1421))) * (1.0 - (0.7 * metal::abs(_e1429))));
    }
    metal::float3 _e1437 = c;
    metal::float4 _e1440 = frame.sun_color;
    float _e1446 = frame.far.w;
    c = _e1437 + (((((_e1440.xyz * fres) * _e1446) * night) * baked) * (leafy ? 0.25 : 1.0));
    if (pinned) {
        metal::float3 _e1455 = c;
        metal::float3 _e1456 = base;
        float _e1460 = frame.signs.x;
        c = _e1455 + ((_e1456 * _e1460) * night);
    }
    metal::float3 _e1464 = c;
    metal::float3 _e1465 = glow;
    c = _e1464 + _e1465;
    metal::float3 _e1467 = c;
    metal::float3 _e1468 = c;
    metal::float3 _e1475 = c;
    c = (_e1467 * (metal::float3(1.0) + (_e1468 * 0.1))) / (metal::float3(1.0) + (_e1475 * 0.42));
    metal::float3 _e1482 = c;
    c = metal::pow(metal::max(_e1482, metal::float3(0.0)), metal::float3(0.45454547)) * 1.06;
    metal::float3 _e1491 = c;
    metal::float3 _e1498 = c;
    float _e1502 = frame.near.w;
    c = metal::max(metal::mix(metal::float3(metal::dot(_e1491, metal::float3(0.3, 0.59, 0.11))), _e1498, _e1502), metal::float3(0.0));
    metal::float3 _e1507 = c;
    float grey = metal::dot(_e1507, metal::float3(0.3, 0.59, 0.11));
    metal::float3 _e1513 = c;
    float _e1528 = frame.sky.w;
    c = metal::mix(_e1513, metal::float3(grey) * metal::mix(metal::float3(0.92, 0.93, 0.98), metal::float3(0.75, 0.8, 0.95), night), (_e1528 * 0.55) * (1.0 - metal::min(1.0, i.mark.w * 4.0)));
    metal::float3 _e1541 = c;
    return fs_mainOutput { metal::float4(_e1541, 1.0) * i.opacity };
}
