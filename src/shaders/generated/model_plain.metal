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
    metal::float4 plot;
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
constant bool DETAIL = false;

float since_front(
    metal::float2 p_1,
    constant Frame& frame
) {
    metal::float4 _e3 = frame.wave;
    metal::float2 d_1 = p_1 - _e3.xy;
    float wander = (13.0 * metal::sin((d_1.x * 0.021) + (1.3 * metal::sin(d_1.y * 0.013)))) + (11.0 * metal::sin((d_1.y * 0.027) - (d_1.x * 0.011)));
    float _e33 = frame.wave.z;
    float _e40 = frame.wave.w;
    return ((_e33 - metal::length(d_1)) - wander) * _e40;
}

float ground_share(
    metal::float2 p_2,
    constant Frame& frame
) {
    float _e4 = frame.tide.x;
    if (_e4 == 0.0) {
        return 1.0;
    }
    float _e8 = since_front(p_2, frame);
    float _e12 = frame.tide.x;
    if (_e12 == 1.0) {
        return (_e8 > 0.35) ? 0.0 : 1.0;
    }
    return metal::smoothstep(-0.35, 0.35, _e8);
}

metal::float2 tile_to_world(
    metal::float2 p_3,
    constant Draw& draw
) {
    float _e4 = draw.origin.x;
    float _e9 = draw.origin.z;
    float _e15 = draw.origin.y;
    float _e20 = draw.origin.z;
    return metal::float2(_e4 + (p_3.x * _e9), _e15 - (p_3.y * _e20));
}

bool in_part(
    metal::float2 p_4,
    constant Draw& draw
) {
    bool local_43 = {};
    bool local_44 = {};
    bool local_45 = {};
    float code = draw.misc.w;
    if (code <= 0.0) {
        return true;
    }
    float row = metal::floor(code / 16384.0);
    float col = metal::floor((code - (row * 16384.0)) / 128.0);
    metal::float2 q_1 = (p_4 * ((code - (row * 16384.0)) - (col * 128.0))) - metal::float2(col, row);
    if (q_1.x >= 0.0) {
        local_43 = q_1.y >= 0.0;
    } else {
        local_43 = false;
    }
    bool _e35 = local_43;
    if (_e35) {
        local_44 = q_1.x < 1.0;
    } else {
        local_44 = false;
    }
    bool _e42 = local_44;
    if (_e42) {
        local_45 = q_1.y < 1.0;
    } else {
        local_45 = false;
    }
    bool _e49 = local_45;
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
    metal::float3 p_5,
    metal::float2 o_1,
    constant Frame& frame,
    metal::depth2d<float, metal::access::sample> shadow_tex,
    metal::sampler shadow_smp
) {
    float _e8 = frame.sun_dir.w;
    float _e12 = shadow_tex.sample_compare(shadow_smp, p_5.xy + (o_1 * _e8), p_5.z);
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
    metal::float3 p_12 = (_e10 * metal::float4(world, 1.0)).xyz;
    float _e18 = shadow_tap(p_12, metal::float2(-1.4, -0.5), frame, shadow_tex, shadow_smp);
    float _e22 = shadow_tap(p_12, metal::float2(0.5, -1.4), frame, shadow_tex, shadow_smp);
    float _e27 = shadow_tap(p_12, metal::float2(1.4, 0.5), frame, shadow_tex, shadow_smp);
    float _e32 = shadow_tap(p_12, metal::float2(-0.5, 1.4), frame, shadow_tex, shadow_smp);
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
    metal::float3 p_13 = (_e17 * metal::float4(world_1, 1.0)).xyz;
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
                    float _e48 = shadow_tap(p_13, metal::float2(_e35 + (_e36 * 0.35), _e40 - (_e41 * 0.35)) * 3.6, frame, shadow_tex, shadow_smp);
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
    float n_4 = metal::mix(a, b, _e48);
    float _e56 = frame.sky.x;
    float _e63 = frame.env.y;
    return 1.0 - (((metal::smoothstep(0.46, 0.72, n_4) * _e56) * 0.13) * (1.0 - _e63));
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
    bool local_46 = {};
    float _e4 = frame.tide.x;
    if (!((_e4 == 0.0))) {
        local_46 = v_1.ipos.w <= 0.0;
    } else {
        local_46 = true;
    }
    bool _e15 = local_46;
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
    bool local_47 = {};
    bool late_1 = metal::floor(v_2.iextra.y) == 5.0;
    float _e18 = frame.params.x;
    if (!(late_1)) {
        local_47 = metal::floor(v_2.iextra.y) == 6.0;
    } else {
        local_47 = true;
    }
    bool _e31 = local_47;
    return _e31 ? metal::mix(metal::fract(v_2.iextra.y), 1.0, metal::smoothstep(late_1 ? 17.0 : 14.0, late_1 ? 18.0 : 15.6, _e18)) : 1.0;
}

metal::float3 model_dims(
    VIn v_3,
    constant Frame& frame,
    constant Draw& draw
) {
    metal::float3 safe = metal::max(v_3.idims.xyz, metal::float3(0.001));
    float _e6 = snug_fit(v_3, frame);
    float _e15 = draw.size.z;
    float _e22 = draw.size.y;
    float _e27 = draw.size.w;
    return ((((_e6 * BUILDING_BASE) * metal::pow(safe / metal::float3(10.0), metal::float3(_e15))) * _e22) * metal::float3(0.5, 0.5, _e27)) * metal::step(metal::float3(0.002), v_3.idims.xyz);
}

metal::float3 model_whole(
    VIn v_4,
    constant Frame& frame,
    constant Draw& draw
) {
    bool local_48 = {};
    bool local_49 = {};
    metal::float3 p_6 = {};
    metal::float2 xy_3 = {};
    metal::float2 _e1 = standing(v_4, frame, draw);
    float _e4 = grow_factor(v_4.ipos.w, frame, draw);
    bool _e7 = in_part(v_4.ipos.xy, draw);
    if (!(!(_e7))) {
        local_48 = _e1.x <= 0.0;
    } else {
        local_48 = true;
    }
    bool _e16 = local_48;
    if (!(_e16)) {
        local_49 = _e4 <= 0.0;
    } else {
        local_49 = true;
    }
    bool _e23 = local_49;
    if (_e23) {
        return metal::float3(0.0);
    }
    metal::float3 _e26 = model_dims(v_4, frame, draw);
    float _e36 = draw.size.x;
    float _e41 = snug_fit(v_4, frame);
    metal::float3 detail = (((static_cast<metal::float3>(v_4.offset.xyz) / metal::float3(256.0)) * _e36) * v_4.idims.w) * _e41;
    float _e59 = frame.rise.x;
    p_6 = (((v_4.anchor.xyz * _e26) + detail) + metal::float3(0.0, _e26.y, 0.0)) * metal::float3(metal::float2(metal::mix(_e4, 0.76 + (0.24 * _e4), _e59)), _e4);
    metal::float3 _e65 = p_6;
    p_6 = _e65 * ((v_4.idims.z > 0.0) ? metal::float3(metal::float2(1.5 - (0.5 * _e1.y)), _e1.y) : metal::float3(_e1.x));
    float kind = metal::floor(v_4.iextra.y);
    float t_1 = frame.env.x;
    float ph = metal::fract(v_4.iextra.y) * 6.2832;
    if (kind == 2.0) {
        float r_1 = metal::sin((t_1 * 1.3) + ph) * 0.09;
        float q_2 = metal::sin((t_1 * 0.9) + (ph * 1.7)) * 0.05;
        float _e111 = p_6.x;
        float _e113 = p_6.y;
        float _e115 = p_6.z;
        float _e119 = p_6.z;
        float _e121 = p_6.y;
        float _e125 = p_6.x;
        p_6 = metal::float3(_e111, _e113 - (_e115 * r_1), ((_e119 + (_e121 * r_1)) + (_e125 * q_2)) + ((metal::sin((t_1 * 1.1) + ph) * 0.35) * v_4.idims.w));
    } else {
        if (kind == 3.0) {
            float _e142 = p_6.z;
            float _e144 = p_6.y;
            p_6.z = _e142 + (metal::abs(_e144) * ((metal::sin((t_1 * 9.0) + ph) * 0.55) + 0.15));
        } else {
            if (kind == 4.0) {
                float k = 1.0 + (0.05 * metal::sin(t_1 * 3.0));
                metal::float3 _e165 = p_6;
                float _e169 = p_6.z;
                p_6 = metal::float3(_e165.xy * k, _e169);
            } else {
                if (kind == 7.0) {
                    float d_2 = static_cast<float>(v_4.offset.w) / 256.0;
                    float s_2 = (metal::sin(ph) * 0.62) * d_2;
                    metal::float3 _e182 = p_6;
                    float _e191 = draw.size.x;
                    p_6 = _e182 + (((metal::float3(s_2, 0.0, metal::abs(s_2) * 0.22) * _e191) * v_4.idims.w) * metal::step(0.01, metal::abs(d_2)));
                }
            }
        }
    }
    float _e202 = p_6.z;
    p_6.z = _e202 + v_4.iextra.x;
    float c_2 = metal::cos(v_4.ipos.z);
    float s_3 = metal::sin(v_4.ipos.z);
    metal::float2 _e214 = tile_to_world(v_4.ipos.xy, draw);
    float _e216 = p_6.x;
    float _e219 = p_6.y;
    float _e223 = p_6.x;
    float _e226 = p_6.y;
    xy_3 = _e214 + metal::float2((_e216 * c_2) - (_e219 * s_3), (_e223 * s_3) + (_e226 * c_2));
    if (kind == 1.0) {
        metal::float2 _e234 = xy_3;
        float _e247 = p_6.z;
        float _e254 = frame.sky.z;
        xy_3 = _e234 + (((metal::float2(metal::sin((t_1 * 1.4) + ph), metal::cos((t_1 * 1.1) + (ph * 1.3))) * _e247) * 0.035) * _e254);
    }
    metal::float2 _e257 = xy_3;
    float _e259 = p_6.z;
    return metal::float3(_e257, _e259);
}

float cut_height(
    VIn v_5,
    constant Frame& frame
) {
    bool local_50 = {};
    float _e4 = frame.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_50 = v_5.idims.z <= 0.0;
    } else {
        local_50 = true;
    }
    bool _e15 = local_50;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = frame.viewport.z;
    return _e20 * (0.82 + (0.36 * metal::fract(static_cast<float>(v_5.iparams.w) * 0.381966)));
}

float sunk(
    VIn v_6,
    constant Frame& frame,
    constant Draw& draw
) {
    bool local_51 = {};
    float _e4 = frame.tide.x;
    if (!((_e4 == 0.0))) {
        local_51 = v_6.idims.z <= 0.0;
    } else {
        local_51 = true;
    }
    bool _e15 = local_51;
    if (_e15) {
        return 0.0;
    }
    float _e17 = snug_fit(v_6, frame);
    float _e27 = draw.size.z;
    float _e33 = draw.size.y;
    float _e38 = draw.size.w;
    float _e43 = draw.size.x;
    float _e49 = snug_fit(v_6, frame);
    float tall = ((((_e17 * BUILDING_BASE) * metal::pow(v_6.idims.z / BUILDING_BASE, _e27)) * _e33) * _e38) + (((4.0 * _e43) * v_6.idims.w) * _e49);
    metal::float2 _e52 = standing(v_6, frame, draw);
    float _e56 = cut_height(v_6, frame);
    return (1.0 - _e52.x) * metal::min(tall, _e56);
}

metal::float3 model_world(
    VIn v_7,
    constant Frame& frame,
    constant Draw& draw
) {
    metal::float3 _e1 = model_whole(v_7, frame, draw);
    float _e4 = cut_height(v_7, frame);
    float _e6 = sunk(v_7, frame, draw);
    return metal::float3(_e1.xy, metal::min(_e1.z, _e4) - _e6);
}

metal::float3 model_normal(
    VIn v_8
) {
    float c_3 = metal::cos(v_8.ipos.z);
    float s_4 = metal::sin(v_8.ipos.z);
    return metal::float3((v_8.normal.x * c_3) - (v_8.normal.y * s_4), (v_8.normal.x * s_4) + (v_8.normal.y * c_3), v_8.normal.z);
}

bool is_leafy(
    VIn v_9
) {
    bool local_52 = {};
    bool local_53 = {};
    bool local_54 = {};
    bool local_55 = {};
    bool local_56 = {};
    metal::float3 c_4 = v_9.color.xyz;
    if (!((metal::floor(v_9.iextra.y) == 1.0))) {
        if (v_9.idims.z <= 0.0) {
            local_53 = v_9.anchor.w < 0.004;
        } else {
            local_53 = false;
        }
        bool _e22 = local_53;
        if (_e22) {
            local_54 = v_9.color.w < 0.5;
        } else {
            local_54 = false;
        }
        bool _e30 = local_54;
        if (_e30) {
            local_55 = c_4.y > (c_4.x * 1.12);
        } else {
            local_55 = false;
        }
        bool _e39 = local_55;
        if (_e39) {
            local_56 = c_4.y > (c_4.z * 1.35);
        } else {
            local_56 = false;
        }
        bool _e48 = local_56;
        local_52 = _e48;
    } else {
        local_52 = true;
    }
    bool _e50 = local_52;
    return _e50;
}

metal::float3 model_color(
    VIn v_10
) {
    metal::float3 c_5 = v_10.color.xyz * metal::mix(metal::float3(1.0), v_10.itint.xyz, v_10.color.w);
    return ((c_5 * c_5) * ((c_5 * 0.305306) + metal::float3(0.682171))) + (c_5 * 0.012523);
}

float height_at(
    metal::float2 p_7,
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
    metal::float2 uv_2 = metal::float2(_e11, _e15) + ((p_7 * _e20) * metal::float2(1.0, -1.3333334));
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
    metal::float2 p_8
) {
    return metal::fract(metal::sin(metal::dot(p_8, metal::float2(12.9898, 78.233))) * 43758.547);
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
    metal::float2 p_9,
    metal::float2 d,
    metal::float2 half_size_2
) {
    metal::float2 k_1 = metal::float2(1.0) / metal::select(d, metal::float2(0.001), metal::abs(d) < metal::float2(0.001));
    metal::float2 a_2 = -(p_9) * k_1;
    metal::float2 b_2 = metal::abs(k_1) * half_size_2;
    return metal::float2(metal::max(a_2.x - b_2.x, a_2.y - b_2.y), metal::min(a_2.x + b_2.x, a_2.y + b_2.y));
}

Roof roof(
    metal::float2 p_10,
    metal::float2 ext,
    float px,
    metal::float3 v_11,
    metal::float3 l,
    float seed,
    metal::float3 wall_1,
    metal::float4 g
) {
    Roof o_2 = {};
    metal::float3 skin = metal::float3(0.44, 0.36, 0.27);
    bool local_57 = {};
    bool local_58 = {};
    bool local_59 = {};
    metal::float2 hs = {};
    metal::float3 c_1 = {};
    metal::float3 n_1 = metal::float3(0.0, 0.0, 1.0);
    bool local_60 = {};
    metal::float3 n_2 = {};
    o_2.n = metal::float3(0.0, 0.0, 1.0);
    o_2.sun = 1.0;
    o_2.ao = 1.0;
    o_2.glow = 0.0;
    o_2.gloss = 0.0;
    float h = metal::fract(seed * 0.618034);
    float near = 1.0 - metal::smoothstep(0.16, 0.7, px);
    if (h > 0.18) {
        skin = metal::float3(0.27, 0.19, 0.15);
    }
    if (h > 0.34) {
        skin = metal::float3(0.7, 0.6, 0.46);
    }
    if (h > 0.46) {
        skin = metal::mix(wall_1, metal::float3(0.52, 0.25, 0.13), 0.22);
    }
    metal::float3 _e56 = skin;
    o_2.base = metal::mix(wall_1, _e56, 0.7 * near);
    float fade = 1.0 - metal::smoothstep(0.2, 0.42, px);
    if (fade <= 0.0) {
        Roof _e67 = o_2;
        return _e67;
    }
    metal::float3 far_out = o_2.base;
    metal::float2 inner = ext - metal::float2(0.25);
    metal::float2 look = -(v_11.xy) / metal::float2(metal::max(v_11.z, 0.3));
    metal::float2 sun_1 = l.xy / metal::float2(metal::max(l.z, 0.3));
    metal::float2 q_3 = p_10 + (look * 0.7);
    float rim = metal::max(metal::abs(p_10.x) - inner.x, metal::abs(p_10.y) - inner.y);
    float past = metal::max(metal::abs(q_3.x) - inner.x, metal::abs(q_3.y) - inner.y);
    float along = metal::step(ext.x, ext.y);
    metal::float2 u_3 = (along > 0.5) ? q_3.yx : q_3;
    metal::float2 eu = (along > 0.5) ? inner.yx : inner;
    float strips = metal::max(1.0, metal::rint(eu.y / 1.1));
    float w_2 = (((u_3.y / eu.y) * 0.5) + 0.5) * strips;
    float seam = ((metal::abs(metal::fract(w_2 + 0.5) - 0.5) * 2.0) * eu.y) / strips;
    float lap = metal::floor((u_3.x / 4.5) + (metal::fract((metal::floor(w_2) * 0.618) + (h * 7.0)) * 3.0));
    metal::float3 _e158 = o_2.base;
    float _e162 = hash(metal::float2(lap + seed, metal::floor(w_2)));
    o_2.base = _e158 * ((0.93 + (0.13 * _e162)) + ((g.x - 0.5) * 0.35));
    metal::float3 _e175 = o_2.base;
    o_2.base = _e175 * (1.0 - ((0.22 * (1.0 - metal::smoothstep(0.03, 0.05 + px, seam))) * metal::clamp(0.12 / px, 0.0, 1.0)));
    metal::float2 thrown = q_3 + (sun_1 * 0.7);
    o_2.sun = 1.0 - metal::smoothstep(-(px), px, metal::max(metal::abs(thrown.x) - inner.x, metal::abs(thrown.y) - inner.y));
    o_2.ao = metal::mix(0.66, 1.0, metal::smoothstep(0.0, 1.1, -(past)));
    metal::float2 zones = metal::max(metal::float2(1.0), metal::floor(eu / metal::float2(4.2, 3.6)));
    metal::float2 size = (eu * 2.0) / zones;
    metal::float2 m = (along > 0.5) ? (p_10 + ((look * 0.7) * 0.5)).yx : (p_10 + ((look * 0.7) * 0.5));
    metal::float2 zone = metal::clamp(metal::floor((((m / eu) * 0.5) + metal::float2(0.5)) * zones), metal::float2(0.0), zones - metal::float2(1.0));
    float _e260 = hash((zone * 1.7) + metal::float2(seed * 0.61));
    bool wide_1 = (zones.x * zones.y) > 5.0;
    if (_e260 > (wide_1 ? 0.56 : 0.3)) {
        local_57 = size.y > 3.2;
    } else {
        local_57 = false;
    }
    bool _e276 = local_57;
    if (_e276) {
        float k2_ = metal::fract(_e260 * 57.0);
        float k3_ = metal::fract(_e260 * 311.0);
        if (k2_ > (wide_1 ? 0.62 : 0.8)) {
            local_58 = metal::min(size.x, size.y) > 5.5;
        } else {
            local_58 = false;
        }
        bool block = local_58;
        if (!(block)) {
            local_59 = k3_ > 0.35;
        } else {
            local_59 = false;
        }
        bool skylight = local_59;
        hs = skylight ? metal::float2(0.62, 1.0) : metal::float2(0.42 + (0.2 * k2_), 0.42);
        if (block) {
            hs = metal::float2(1.5 + (0.8 * k3_), 1.3);
        }
        float tall_1 = block ? 0.7 : (skylight ? 0.28 : 0.62);
        float _e325 = hs.x;
        float pitch = (_e325 * 2.0) + 0.75;
        float row_1 = block ? 1.0 : metal::min(1.0 + metal::floor(k2_ * 5.0), metal::floor((size.x - 1.4) / pitch));
        float _e362 = hs.y;
        metal::float2 mid = (((((zone + metal::float2(0.5)) / zones) * 2.0) - metal::float2(1.0)) * eu) + ((metal::float2(k3_, metal::fract(_e260 * 911.0)) - metal::float2(0.5)) * metal::max((size - metal::float2(row_1 * pitch, _e362 * 2.0)) - metal::float2(1.6), metal::float2(0.0)));
        float _e381 = hs.y;
        metal::float2 off = metal::abs(m - mid) - metal::float2((row_1 * pitch) * 0.5, _e381);
        if (metal::max(off.x, off.y) < 1.3) {
            float one = metal::clamp(metal::rint(((m.x - mid.x) / pitch) + ((row_1 - 1.0) * 0.5)), 0.0, row_1 - 1.0) - ((row_1 - 1.0) * 0.5);
            metal::float2 au = mid + metal::float2(one * pitch, 0.0);
            metal::float2 at_1 = (along > 0.5) ? au.yx : au;
            metal::float2 _e416 = hs;
            metal::float2 _e417 = hs;
            hs = (along > 0.5) ? _e417.yx : _e416;
            metal::float2 _e423 = hs;
            metal::float2 _e424 = through(q_3 - at_1, sun_1, _e423);
            float _e426 = o_2.sun;
            o_2.sun = _e426 * (1.0 - metal::clamp((metal::min(_e424.y, tall_1) - metal::max(_e424.x, 0.0)) / (0.08 + px), 0.0, 1.0));
            float _e443 = o_2.ao;
            float _e449 = hs.x;
            float _e456 = hs.y;
            o_2.ao = _e443 * metal::mix(0.72, 1.0, metal::smoothstep(0.0, 0.5, metal::max(metal::abs(q_3.x - at_1.x) - _e449, metal::abs(q_3.y - at_1.y) - _e456)));
            metal::float2 _e467 = hs;
            metal::float2 _e468 = through(p_10 - at_1, look, _e467);
            float into = metal::max(_e468.x, 0.7 - tall_1);
            float cover = metal::clamp((metal::min(_e468.y, 0.7) - into) / (px * 1.4), 0.0, 1.0);
            if (cover > 0.0) {
                metal::float2 t_2 = (p_10 - at_1) + (look * into);
                bool top = _e468.x < (0.7 - tall_1);
                c_1 = metal::mix(metal::float3(0.62, 0.6, 0.56), metal::float3(0.5, 0.4, 0.32), metal::step(0.6, k3_));
                if (top) {
                    float _e509 = hs.x;
                    float _e514 = hs.y;
                    float edge = metal::max(metal::abs(t_2.x) - _e509, metal::abs(t_2.y) - _e514);
                    if (skylight) {
                        float glass_1 = metal::smoothstep(0.0, px, -(edge) - 0.1) * metal::smoothstep(0.0, px, ((along > 0.5) ? metal::abs(t_2.x) : metal::abs(t_2.y)) - 0.04);
                        c_1 = metal::mix(metal::float3(0.72, 0.68, 0.6), metal::float3(0.16, 0.27, 0.34), glass_1);
                        o_2.glow = (glass_1 * metal::step(0.45, metal::fract((k2_ * 7.0) + (one * 0.37)))) * cover;
                        o_2.gloss = (glass_1 * 0.5) * cover;
                    } else {
                        float _e560 = hs.x;
                        float _e562 = hs.y;
                        float fan = metal::length(t_2) - (metal::min(_e560, _e562) * 0.68);
                        metal::float3 _e567 = c_1;
                        c_1 = _e567 * (1.0 - ((0.55 * metal::smoothstep(px, -(px), fan)) * metal::smoothstep(-(px), px, metal::abs(fan + 0.13) - 0.03)));
                    }
                } else {
                    metal::float2 _e584 = hs;
                    metal::float2 gap = metal::abs(metal::abs(t_2) - _e584);
                    if (gap.x < gap.y) {
                        n_1 = metal::float3(metal::sign(t_2.x), 0.0, 0.0);
                    } else {
                        n_1 = metal::float3(0.0, metal::sign(t_2.y), 0.0);
                    }
                    metal::float3 _e600 = c_1;
                    c_1 = _e600 * 0.85;
                }
                metal::float3 _e605 = o_2.base;
                metal::float3 _e606 = c_1;
                o_2.base = metal::mix(_e605, _e606, cover);
                metal::float3 _e610 = o_2.n;
                metal::float3 _e611 = n_1;
                o_2.n = metal::mix(_e610, _e611, cover);
                float _e615 = o_2.sun;
                o_2.sun = metal::mix(_e615, 1.0, cover);
                float _e620 = o_2.ao;
                o_2.ao = metal::mix(_e620, 0.95, cover);
            }
        }
    }
    float inside = metal::smoothstep(-(px), px, past);
    if (past > -(px)) {
        local_60 = rim < px;
    } else {
        local_60 = false;
    }
    bool _e631 = local_60;
    if (_e631) {
        n_2 = metal::float3(0.0, -(metal::sign(q_3.y)), 0.0);
        if ((metal::abs(q_3.x) - inner.x) > (metal::abs(q_3.y) - inner.y)) {
            n_2 = metal::float3(-(metal::sign(q_3.x)), 0.0, 0.0);
        }
        metal::float3 _e656 = o_2.base;
        o_2.base = metal::mix(_e656, wall_1 * 0.9, inside);
        metal::float3 _e662 = o_2.n;
        metal::float3 _e663 = n_2;
        o_2.n = metal::mix(_e662, _e663, inside);
        float _e667 = o_2.sun;
        o_2.sun = metal::mix(_e667, 1.0, inside);
        float _e672 = o_2.ao;
        o_2.ao = metal::mix(_e672, 0.8, inside);
        float _e676 = o_2.glow;
        o_2.glow = _e676 * (1.0 - inside);
    }
    float coping = metal::smoothstep(-(px), px, rim);
    metal::float3 _e684 = o_2.base;
    o_2.base = metal::mix(metal::mix(_e684, metal::mix(wall_1, metal::float3(0.8, 0.7, 0.56), 0.35), coping), far_out, 1.0 - fade);
    metal::float3 _e697 = o_2.n;
    o_2.n = metal::mix(_e697, metal::float3(0.0, 0.0, 1.0), metal::max(coping, 1.0 - fade));
    float _e708 = o_2.sun;
    o_2.sun = metal::mix(_e708, 1.0, metal::max(coping, 1.0 - fade));
    float _e716 = o_2.ao;
    o_2.ao = metal::mix(_e716, 1.0, metal::max(coping, 1.0 - fade));
    float _e723 = o_2.glow;
    o_2.glow = _e723 * ((1.0 - coping) * fade);
    Roof _e728 = o_2;
    return _e728;
}

float wall_at(
    float i_2,
    float many,
    float seed_1
) {
    bool local_61 = {};
    float _e6 = hash(metal::float2(i_2, seed_1 * 1.9));
    if (!((i_2 < 0.5))) {
        local_61 = i_2 > (many - 0.5);
    } else {
        local_61 = true;
    }
    bool _e20 = local_61;
    return i_2 + (_e20 ? 0.0 : ((_e6 - 0.5) * 0.7));
}

metal::float3 room_along(
    float at,
    float reach,
    float wide,
    float seed_2
) {
    float i_3 = {};
    float last = {};
    bool local_62 = {};
    float many_1 = metal::max(1.0, metal::rint((reach * 2.0) / wide));
    float x_1 = metal::clamp((((at / reach) * 0.5) + 0.5) * many_1, 0.0, many_1 - 0.001);
    i_3 = metal::floor(x_1);
    float _e22 = i_3;
    float _e23 = wall_at(_e22, many_1, seed_2);
    if (x_1 < _e23) {
        float _e25 = i_3;
        i_3 = _e25 - 1.0;
    } else {
        float _e28 = i_3;
        float _e31 = wall_at(_e28 + 1.0, many_1, seed_2);
        if (x_1 >= _e31) {
            float _e33 = i_3;
            i_3 = _e33 + 1.0;
        }
    }
    float _e36 = i_3;
    last = _e36 + 1.0;
    float _e40 = i_3;
    float pair = metal::floor(_e40 * 0.5) * 2.0;
    if ((pair + 2.0) <= many_1) {
        float _e54 = hash(metal::float2(pair, seed_2 * 1.3));
        local_62 = _e54 > 0.55;
    } else {
        local_62 = false;
    }
    bool _e58 = local_62;
    if (_e58) {
        i_3 = pair;
        last = pair + 2.0;
    }
    float _e61 = i_3;
    float _e62 = wall_at(_e61, many_1, seed_2);
    float _e63 = last;
    float _e64 = wall_at(_e63, many_1, seed_2);
    float _e65 = i_3;
    return metal::float3(_e65, (((_e62 + _e64) / many_1) - 1.0) * reach, ((_e64 - _e62) / many_1) * reach);
}

Roof rooms(
    metal::float2 p_11,
    metal::float2 ext_1,
    float px_1,
    metal::float3 v_12,
    metal::float3 l_1,
    float seed_3,
    metal::float3 clay,
    constant Frame& frame
) {
    Roof o_3 = {};
    metal::float2 middle = metal::float2(0.0);
    metal::float2 half_room = {};
    metal::float2 cell = metal::float2(0.0);
    bool office = false;
    bool local_63 = {};
    float open = {};
    float side = {};
    metal::float3 n_3 = {};
    float shade = {};
    float corner = {};
    metal::float3 boards = {};
    float lamp = {};
    o_3.n = metal::float3(0.0, 0.0, 1.0);
    o_3.sun = 1.0;
    o_3.ao = 1.0;
    o_3.glow = 0.0;
    o_3.gloss = 0.0;
    o_3.base = clay;
    bool turn = ext_1.y > ext_1.x;
    metal::float2 e_1 = turn ? ext_1.yx : ext_1;
    metal::float2 m_1 = turn ? p_11.yx : p_11;
    half_room = e_1;
    bool big = e_1.y > 9.0;
    metal::float2 floor_half = e_1 - metal::float2(5.2);
    metal::float2 core = big ? metal::clamp(floor_half * metal::float2(0.5, 0.42), metal::float2(1.6), metal::float2(11.0, 5.0)) : metal::float2(0.0);
    if (big) {
        if (metal::abs(m_1.y) > floor_half.y) {
            float side_1 = metal::sign(m_1.y);
            metal::float3 _e67 = room_along(m_1.x, e_1.x, 5.4, seed_3 + side_1);
            middle = metal::float2(_e67.y, side_1 * (e_1.y - (5.2 * 0.5)));
            half_room = metal::float2(_e67.z, 5.2 * 0.5);
            cell = metal::float2(_e67.x, side_1);
        } else {
            if (metal::abs(m_1.x) > floor_half.x) {
                float side_2 = metal::sign(m_1.x);
                metal::float3 _e93 = room_along(m_1.y, floor_half.y, 5.4, seed_3 + (side_2 * 3.0));
                middle = metal::float2(side_2 * (e_1.x - (5.2 * 0.5)), _e93.y);
                half_room = metal::float2(5.2 * 0.5, _e93.z);
                cell = metal::float2(_e93.x, side_2 * 3.0);
            } else {
                half_room = floor_half;
                cell = metal::float2(7.0);
                office = true;
            }
        }
    } else {
        float hall = (e_1.y > 3.4) ? 0.8 : 0.0;
        float _e120 = hash(metal::float2(seed_3, 8.1));
        float off_1 = (hall > 0.0) ? (((_e120 - 0.5) * e_1.y) * 0.5) : 0.0;
        float y_1 = m_1.y - off_1;
        if (hall > 0.0) {
            local_63 = metal::abs(y_1) < hall;
        } else {
            local_63 = false;
        }
        bool _e140 = local_63;
        if (_e140) {
            middle.y = off_1;
            half_room = metal::float2(e_1.x, hall);
        } else {
            float side_3 = (hall > 0.0) ? metal::sign(y_1) : 1.0;
            metal::float3 _e153 = room_along(m_1.x, e_1.x, 4.6, seed_3 + side_3);
            float a_3 = (hall > 0.0) ? (off_1 + (side_3 * hall)) : -(e_1.y);
            float b_3 = (hall > 0.0) ? (side_3 * e_1.y) : e_1.y;
            middle = metal::float2(_e153.y, (a_3 + b_3) * 0.5);
            half_room = metal::float2(_e153.z, metal::abs(b_3 - a_3) * 0.5);
            cell = metal::float2(_e153.x, side_3);
        }
    }
    metal::float2 _e180 = middle;
    metal::float2 _e182 = middle;
    metal::float2 at_2 = turn ? (m_1 - _e182).yx : (m_1 - _e180);
    metal::float2 _e186 = half_room;
    metal::float2 _e187 = half_room;
    metal::float2 hs_1 = metal::max((turn ? _e187.yx : _e186) - metal::float2(0.18), metal::float2(0.1));
    metal::float2 shaft = turn ? core.yx : core;
    metal::float2 look_1 = -(v_12.xy) / metal::float2(metal::max(v_12.z, 0.3));
    metal::float2 sun_2 = l_1.xy / metal::float2(metal::max(l_1.z, 0.3));
    metal::float2 q_4 = at_2 + (look_1 * 1.9);
    metal::float2 _e214 = cell;
    float _e219 = hash(_e214 + metal::float2(seed_3 * 0.73));
    float k2_1 = metal::fract(_e219 * 53.0);
    float past_1 = metal::max(metal::abs(q_4.x) - hs_1.x, metal::abs(q_4.y) - hs_1.y);
    open = metal::smoothstep(px_1, -(px_1), metal::max(metal::abs(at_2.x) - hs_1.x, metal::abs(at_2.y) - hs_1.y));
    side = metal::smoothstep(-(px_1), px_1, past_1);
    n_3 = metal::float3(0.0, -(metal::sign(q_4.y)), 0.0);
    if ((metal::abs(q_4.x) - hs_1.x) > (metal::abs(q_4.y) - hs_1.y)) {
        n_3 = metal::float3(-(metal::sign(q_4.x)), 0.0, 0.0);
    }
    metal::float2 thrown_1 = q_4 + (sun_2 * 1.9);
    shade = metal::smoothstep(-0.05 - px_1, 0.05 + px_1, metal::max(metal::abs(thrown_1.x) - hs_1.x, metal::abs(thrown_1.y) - hs_1.y));
    corner = -(past_1);
    boards = metal::mix(clay * 0.72, metal::float3(0.5, 0.33, 0.2), 0.35 + (0.45 * k2_1));
    float _e301 = hash(metal::float2(seed_3, _e219));
    if (_e301 > 0.86) {
        boards = metal::float3(0.42, 0.47, 0.44);
    }
    float _e311 = frame.lamp_a.w;
    float awake = 1.0 - (_e311 * 0.55);
    lamp = metal::step(awake, metal::fract(_e219 * 29.0)) * metal::mix(1.0, 0.5, metal::smoothstep(0.5, 3.6, metal::length(q_4)));
    bool _e329 = office;
    if (_e329) {
        boards = metal::mix(metal::float3(0.4, 0.25, 0.155), metal::float3(0.34, 0.235, 0.165), k2_1);
        metal::float2 pitch_1 = metal::float2(7.6, 5.4);
        metal::float2 u_4 = turn ? q_4.yx : q_4;
        metal::float2 g_1 = metal::floor(u_4 / pitch_1);
        float _e348 = hash(g_1 + metal::float2(seed_3));
        bool rug = _e348 > 0.72;
        metal::float2 d_3 = metal::abs(u_4 - ((g_1 + metal::float2(0.5)) * pitch_1)) - (rug ? metal::float2(2.2, 1.5) : metal::float2(2.5, 0.95));
        float _e368 = frame.lamp_a.w;
        float _e377 = corner;
        lamp = (metal::step(1.0 - (_e368 * 0.32), metal::fract(_e219 * 29.0)) * metal::mix(0.3, 0.75, metal::smoothstep(0.0, 7.0, _e377))) * (0.8 + ((0.2 * metal::sin((u_4.x * 0.21) + seed_3)) * metal::cos((u_4.y * 0.27) + (seed_3 * 1.7))));
        float _e411 = corner;
        float there = ((metal::smoothstep(px_1, -(px_1), metal::max(d_3.x, d_3.y)) * metal::step(0.32, _e348)) * metal::step(0.8, _e411)) * metal::mix(0.35, 0.9, metal::smoothstep(0.35, 0.12, px_1));
        metal::float3 wood = metal::mix(metal::float3(0.74, 0.55, 0.36), metal::float3(0.6, 0.4, 0.24), metal::step(0.52, _e348));
        metal::float3 _e433 = boards;
        boards = metal::mix(_e433, rug ? metal::mix(metal::float3(0.44, 0.13, 0.09), metal::float3(0.17, 0.26, 0.29), metal::step(0.86, _e348)) : wood, there);
        float within = metal::max(metal::abs(at_2.x) - shaft.x, metal::abs(at_2.y) - shaft.y);
        float behind = metal::max(metal::abs(q_4.x) - shaft.x, metal::abs(q_4.y) - shaft.y);
        float wall_2 = metal::smoothstep(px_1, -(px_1), behind);
        if (wall_2 > 0.0) {
            n_3 = metal::float3(0.0, metal::sign(at_2.y), 0.0);
            if ((metal::abs(at_2.x) - shaft.x) > (metal::abs(at_2.y) - shaft.y)) {
                n_3 = metal::float3(metal::sign(at_2.x), 0.0, 0.0);
            }
        }
        float _e488 = side;
        side = metal::max(_e488, wall_2);
        float _e490 = corner;
        corner = metal::min(_e490, behind);
        float _e492 = shade;
        shade = metal::max(_e492, metal::smoothstep(0.05 + px_1, -0.05 - px_1, metal::max(metal::abs(thrown_1.x) - shaft.x, metal::abs(thrown_1.y) - shaft.y)));
        metal::float2 w_3 = turn ? at_2.yx : at_2;
        float lifts = metal::max(1.0, metal::floor((core.x * 2.0) / 2.6));
        float c_6 = (((w_3.x / core.x) * 0.5) + 0.5) * lifts;
        float hole = metal::max((((metal::abs(metal::fract(c_6) - 0.5) * core.x) * 2.0) / lifts) - 0.95, metal::abs(metal::abs(w_3.y) - (core.y * 0.5)) - metal::min(0.95, (core.y * 0.5) - 0.3));
        float solid = metal::smoothstep(px_1, -(px_1), within);
        float _e555 = open;
        open = _e555 * (1.0 - solid);
        o_3.base = metal::mix(metal::mix(clay, metal::float3(0.8, 0.7, 0.56), solid * 0.5), metal::float3(0.1, 0.08, 0.08), (solid * metal::smoothstep(px_1, -(px_1), hole)) * 0.85);
    } else {
        float rug_1 = metal::step(0.72, metal::fract(_e219 * 7.0)) * metal::step(1.7, metal::min(hs_1.x, hs_1.y));
        metal::float3 _e588 = boards;
        boards = metal::mix(_e588, metal::mix(metal::float3(0.6, 0.24, 0.17), metal::float3(0.24, 0.36, 0.42), metal::step(0.5, k2_1)), (0.7 * rug_1) * metal::smoothstep(px_1, -(px_1), metal::max(metal::abs(q_4.x) - (hs_1.x * 0.6), metal::abs(q_4.y) - (hs_1.y * 0.55))));
    }
    metal::float3 _e621 = o_3.base;
    metal::float3 _e622 = boards;
    float _e629 = side;
    float _e631 = open;
    o_3.base = metal::mix(_e621, metal::mix(_e622, metal::mix(clay, metal::float3(0.85, 0.74, 0.6), 0.5), _e629), _e631);
    metal::float3 _e635 = o_3.n;
    metal::float3 _e636 = n_3;
    float _e637 = side;
    float _e638 = open;
    o_3.n = metal::mix(_e635, _e636, _e637 * _e638);
    float _e642 = shade;
    float _e645 = side;
    float _e648 = open;
    o_3.sun = metal::mix(1.0, metal::mix(1.0 - _e642, 0.75, _e645), _e648);
    float _e652 = corner;
    float _e659 = side;
    float _e662 = open;
    o_3.ao = metal::mix(1.0, metal::mix(metal::mix(0.6, 0.95, metal::smoothstep(0.0, 1.2, _e652)), 0.8, _e659), _e662);
    float _e666 = open;
    float _e667 = lamp;
    float _e669 = corner;
    float _e677 = side;
    o_3.glow = (_e666 * _e667) * metal::mix(0.6 + (0.4 * metal::smoothstep(0.0, 1.6, _e669)), 0.8, _e677);
    Roof _e681 = o_3;
    return _e681;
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
    metal::float4 plot [[user(loc11), flat]];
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
    bool local_13 = {};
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
        local_7 = v.iparams.x < 252u;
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
        local_12 = v.iparams.x < 252u;
    } else {
        local_12 = false;
    }
    bool _e289 = local_12;
    float storeys = _e289 ? static_cast<float>(v.iparams.z) : 0.0;
    float _e307 = draw.size.x;
    o.kit = metal::float4(flat_top ? (deck ? 1.0 : 0.5) : -(storeys), metal::cos(v.ipos.z), metal::sin(v.ipos.z), _e307 * v.idims.w);
    metal::float3 _e312 = model_dims(v, frame, draw);
    metal::float2 half_plot = _e312.xy;
    o.plot = metal::float4(_e40 + (metal::float2(-(metal::sin(v.ipos.z)), metal::cos(v.ipos.z)) * half_plot.y), half_plot);
    metal::float2 _e328 = uv;
    o.uv = _e328;
    o.seed = static_cast<float>(v.iparams.w);
    if (v.iparams.x >= 252u) {
        if (!((v.iparams.x == 255u))) {
            local_13 = v.iparams.x == 252u;
        } else {
            local_13 = true;
        }
        bool _e349 = local_13;
        if (_e349) {
            o.seed = -1.0;
        } else {
            float _e353 = o.seed;
            o.seed = _e353 + 1000.0;
        }
        metal::float4 _e358 = frame.eye;
        metal::float3 to_eye = _e358.xyz - raised;
        metal::float4 _e363 = frame.eye;
        float nearest = metal::length(_e363.xyz) * 0.25;
        float _e385 = o.pos.w;
        float _e398 = o.pos.w;
        float share = (v.iparams.x == 252u) ? (1.0 - ((nearest * (1.01 + ((0.04 * ((_e385 / nearest) - 1.0)) / 11.0))) / _e398)) : (((v.iparams.x == 255u) ? 110.0 : ((v.iparams.x == 254u) ? 46.0 : 4.0)) / metal::length(to_eye));
        metal::float4x4 _e409 = frame.view_proj;
        metal::float4 toward = _e409 * metal::float4(raised + (to_eye * share), 1.0);
        float _e422 = o.pos.w;
        o.pos.z = (toward.z / toward.w) * _e422;
    }
    VOut _e424 = o;
    const auto _tmp = _e424;
    return vs_mainOutput { _tmp.pos, _tmp.world, _tmp.normal, _tmp.color, _tmp.uv, _tmp.material, _tmp.seed, _tmp.mark, _tmp.opacity, _tmp.cut, _tmp.spot, _tmp.kit, _tmp.plot };
}


struct fs_mainInput {
    metal::float3 world_2 [[user(loc0), center_perspective]];
    metal::float3 normal [[user(loc1), center_perspective]];
    metal::float4 color [[user(loc2), center_perspective]];
    metal::float2 uv_1 [[user(loc3), center_perspective]];
    uint material [[user(loc4), flat]];
    float seed_4 [[user(loc5), flat]];
    metal::float4 mark [[user(loc6), flat]];
    float opacity [[user(loc8), flat]];
    metal::float2 cut [[user(loc7), center_perspective]];
    metal::float4 spot [[user(loc9), center_perspective]];
    metal::float4 kit [[user(loc10), flat]];
    metal::float4 plot [[user(loc11), flat]];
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
    const VOut i = { pos, varyings_1.world_2, varyings_1.normal, varyings_1.color, varyings_1.uv_1, varyings_1.material, varyings_1.seed_4, varyings_1.mark, varyings_1.opacity, {}, varyings_1.cut, varyings_1.spot, varyings_1.kit, varyings_1.plot };
    metal::float3 n = {};
    metal::float3 base = {};
    bool local_14 = {};
    float gloss = 0.1;
    metal::float3 glow = metal::float3(0.0);
    float local_sun = 1.0;
    float local_ao = 1.0;
    bool local_15 = {};
    bool local_16 = {};
    bool local_17 = {};
    bool local_18 = {};
    bool local_19 = {};
    bool local_20 = {};
    bool local_21 = {};
    bool local_22 = {};
    bool local_23 = {};
    bool local_24 = {};
    bool local_25 = {};
    bool local_26 = {};
    bool local_27 = {};
    bool local_28 = {};
    metal::float2 half_size = {};
    float sheen = 0.5;
    bool local_29 = {};
    metal::float3 glass = {};
    float dusk = 0.0;
    metal::float3 wall = {};
    bool local_30 = {};
    bool local_31 = {};
    bool local_32 = {};
    bool local_33 = {};
    bool local_34 = {};
    metal::float2 p = {};
    float clear = {};
    float sun = 1.0;
    bool local_35 = {};
    bool local_36 = {};
    bool local_37 = {};
    metal::float3 cc = {};
    bool local_38 = {};
    bool local_39 = {};
    float sh = 1.0;
    bool local_40 = {};
    metal::float3 c = {};
    bool local_41 = {};
    bool local_42 = {};
    n = metal::normalize(i.normal);
    metal::float4 _e6 = frame.eye;
    metal::float3 v_13 = metal::normalize(_e6.xyz - i.world);
    base = i.color.xyz;
    if (i.cut.x > 0.999) {
        local_14 = i.cut.y < 0.02;
    } else {
        local_14 = false;
    }
    bool sliced = local_14;
    if (sliced) {
        n = metal::float3(0.0, 0.0, 1.0);
        base = metal::mix(i.mark.xyz * i.mark.xyz, metal::float3(0.66, 0.52, 0.38), 0.62);
    }
    float baked = sliced ? 1.0 : i.color.w;
    float night = frame.env.y;
    metal::float2 fw = metal::fwidth(i.uv);
    metal::float4 _e70 = grain((i.world.xy * 1.6) + metal::float2(i.world.z * 1.1, i.world.z * 1.7), frame, grain_tex, grain_smp);
    metal::float4 _e73 = frame.sun_dir;
    metal::float3 l_2 = _e73.xyz;
    metal::float4 _e82 = metal::fwidth(i.spot);
    metal::float4 bend = DETAIL ? _e82 : metal::float4(0.0);
    bool bent = (bend.z + bend.w) > (metal::max(bend.x, bend.y) * 0.02);
    if (DETAIL) {
        local_15 = i.kit.x > 0.0;
    } else {
        local_15 = false;
    }
    bool _e102 = local_15;
    if (_e102) {
        local_16 = !(sliced);
    } else {
        local_16 = false;
    }
    bool _e107 = local_16;
    if (_e107) {
        float _e111 = n.z;
        local_17 = _e111 > 0.9;
    } else {
        local_17 = false;
    }
    bool _e115 = local_17;
    if (_e115) {
        if (!((i.kit.x > 0.6))) {
            if (!(bent)) {
                local_20 = metal::min(i.spot.z, i.spot.w) > 2.6;
            } else {
                local_20 = false;
            }
            bool _e136 = local_20;
            local_19 = _e136;
        } else {
            local_19 = true;
        }
        bool _e138 = local_19;
        local_18 = _e138;
    } else {
        local_18 = false;
    }
    bool _e140 = local_18;
    if (_e140) {
        float c_7 = i.kit.y;
        float s_5 = i.kit.z;
        float px_2 = metal::max(metal::max(bend.x, bend.y), 0.001);
        metal::float2 ext_2 = bent ? metal::float2(400.0) : i.spot.zw;
        metal::float3 _e182 = base;
        Roof _e183 = roof(i.spot.xy, ext_2, px_2, metal::float3((v_13.x * c_7) + (v_13.y * s_5), (v_13.y * c_7) - (v_13.x * s_5), v_13.z), metal::float3((l_2.x * c_7) + (l_2.y * s_5), (l_2.y * c_7) - (l_2.x * s_5), l_2.z), i.seed, _e182, _e70);
        float _e185 = n.z;
        float top_1 = metal::smoothstep(0.985, 0.999, _e185);
        metal::float3 _e189 = base;
        base = metal::mix(metal::mix(_e189, metal::float3(0.8, 0.7, 0.56), 0.3), _e183.base, top_1);
        metal::float3 _e198 = n;
        n = metal::mix(_e198, metal::float3((_e183.n[0] * c_7) - (_e183.n[1] * s_5), (_e183.n[0] * s_5) + (_e183.n[1] * c_7), _e183.n[2]), top_1);
        local_sun = metal::mix(1.0, _e183.sun, top_1);
        local_ao = metal::mix(1.0, _e183.ao, top_1);
        metal::float3 _e223 = glow;
        metal::float4 _e226 = frame.lamp_a;
        float _e235 = frame.lamp_b.w;
        glow = _e223 + (((((_e226.xyz * _e183.glow) * top_1) * night) * _e235) * 0.8);
        float _e240 = gloss;
        gloss = _e240 + (_e183.gloss * top_1);
    }
    if (DETAIL) {
        local_21 = sliced;
    } else {
        local_21 = false;
    }
    bool _e248 = local_21;
    if (_e248) {
        local_22 = i.kit.w > 0.0;
    } else {
        local_22 = false;
    }
    bool _e256 = local_22;
    if (_e256) {
        local_23 = i.plot.z > 0.5;
    } else {
        local_23 = false;
    }
    bool _e264 = local_23;
    if (_e264) {
        float c_8 = i.kit.y;
        float s_6 = i.kit.z;
        metal::float2 d_4 = i.world.xy - i.plot.xy;
        float _e300 = frame.params.z;
        metal::float3 _e329 = base;
        Roof _e330 = rooms(metal::float2((d_4.x * c_8) + (d_4.y * s_6), (d_4.y * c_8) - (d_4.x * s_6)) / metal::float2(i.kit.w), i.plot.zw / metal::float2(i.kit.w), 0.6 / (i.kit.w * _e300), metal::float3((v_13.x * c_8) + (v_13.y * s_6), (v_13.y * c_8) - (v_13.x * s_6), v_13.z), metal::float3((l_2.x * c_8) + (l_2.y * s_6), (l_2.y * c_8) - (l_2.x * s_6), l_2.z), i.seed, _e329, frame);
        base = _e330.base;
        local_sun = _e330.sun;
        local_ao = _e330.ao;
        n = metal::float3((_e330.n[0] * c_8) - (_e330.n[1] * s_6), (_e330.n[0] * s_6) + (_e330.n[1] * c_8), _e330.n[2]);
        metal::float3 _e351 = glow;
        metal::float4 _e354 = frame.lamp_a;
        metal::float4 _e358 = frame.lamp_b;
        float _e380 = frame.lamp_b.w;
        glow = _e351 + (((((metal::mix(_e354.xyz, _e358.xyz, 0.6) * ((_e330.base * 0.6) + metal::float3(metal::dot(_e330.base, metal::float3(0.2, 0.3, 0.1))))) * _e330.glow) * night) * _e380) * 0.8);
    }
    if (i.material >= 1u) {
        local_24 = i.material <= 4u;
    } else {
        local_24 = false;
    }
    bool _e394 = local_24;
    if (_e394) {
        local_25 = !(sliced);
    } else {
        local_25 = false;
    }
    bool _e399 = local_25;
    if (_e399) {
        bool curtain = i.material == 4u;
        float storeys_1 = -(i.kit.x);
        metal::float2 cell_1 = metal::floor(i.uv);
        metal::float2 q_5 = metal::fract(i.uv) - metal::float2(0.5, 0.48);
        if (DETAIL) {
            local_26 = storeys_1 > 3.5;
        } else {
            local_26 = false;
        }
        bool _e420 = local_26;
        if (_e420) {
            local_27 = cell_1.y < 0.5;
        } else {
            local_27 = false;
        }
        bool _e427 = local_27;
        if (_e427) {
            local_28 = i.material <= 2u;
        } else {
            local_28 = false;
        }
        bool street = local_28;
        half_size = street ? metal::float2(0.37, 0.36) : metal::float2(0.27, 0.31);
        if (curtain) {
            half_size = metal::float2(0.44, 0.44);
        }
        float r_2 = curtain ? 0.03 : 0.07;
        float px_3 = metal::max(metal::max(fw.x, fw.y), 0.0001);
        float sharp = 1.0 - metal::smoothstep(0.35, 0.75, px_3);
        float _e464 = hash(cell_1 + metal::float2(i.seed * 3.1));
        float h2_ = metal::fract(_e464 * 91.7);
        float h3_ = metal::fract(_e464 * 37.3);
        if (DETAIL) {
            local_29 = curtain;
        } else {
            local_29 = false;
        }
        bool _e477 = local_29;
        if (_e477) {
            metal::float3 _e479 = n;
            metal::float3 back = metal::reflect(-(v_13), _e479);
            metal::float4 _e498 = grain_tex.sample(grain_smp, ((i.uv * metal::float2(0.021, 0.027)) + (back.xy * 0.22)) + metal::float2(i.seed * 0.37), metal::level(1.0));
            sheen = _e498.x;
        }
        if (curtain) {
            float up = metal::clamp(i.uv.y / metal::max(storeys_1, 6.0), 0.0, 1.0);
            float _e524 = sheen;
            glass = metal::mix(metal::float3(0.1, 0.22, 0.3), metal::float3(0.42, 0.62, 0.72), metal::clamp(((up * 0.55) + ((_e464 - 0.5) * 0.28)) + (metal::smoothstep(0.4, 0.66, _e524) * 0.55), 0.0, 1.0));
            metal::float3 _e535 = glass;
            metal::float3 _e536 = base;
            glass = metal::mix(_e535, _e536, 0.22);
        } else {
            float _e552 = sheen;
            glass = metal::mix(metal::float3(0.06, 0.1, 0.14), metal::float3(0.24, 0.36, 0.44), metal::clamp(((q_5.y * 0.9) + 0.35) + ((_e552 - 0.5) * 1.2), 0.0, 1.0));
        }
        if (!(curtain)) {
            metal::float3 _e563 = glass;
            glass = metal::mix(_e563, metal::float3(0.95, 0.6, 0.2), metal::step(0.88, _e464) * 0.65);
        }
        if (night > 0.0) {
            float _e580 = hash(metal::float2(i.seed, 4.7));
            float first = (0.6 * _e580) + (0.15 * h2_);
            dusk = metal::smoothstep(first, first + 0.25, night);
        }
        float _e592 = frame.lamp_a.w;
        float _e600 = dusk;
        float lit = metal::step(1.0 - (_e592 * (curtain ? 0.71 : 1.0)), _e464) * _e600;
        float cover_1 = curtain ? 0.7 : 0.3;
        metal::float4 _e607 = frame.lamp_a;
        metal::float4 _e611 = frame.lamp_b;
        metal::float3 lamp_1 = metal::mix(_e607.xyz, _e611.xyz, metal::fract(_e464 * 7.3));
        metal::float3 shell = base;
        metal::float3 _e618 = glass;
        metal::float3 average = metal::mix(shell, _e618, cover_1);
        if (sharp > 0.0) {
            wall = shell;
            float near_1 = 1.0 - metal::smoothstep(0.02, 0.06, px_3);
            if (DETAIL) {
                local_30 = !(curtain);
            } else {
                local_30 = false;
            }
            bool _e633 = local_30;
            if (_e633) {
                if (street) {
                    metal::float3 _e634 = wall;
                    wall = metal::mix(_e634, metal::float3(0.8, 0.7, 0.55), 0.32);
                }
                if (storeys_1 > 3.5) {
                    local_31 = cell_1.y < 1.5;
                } else {
                    local_31 = false;
                }
                bool _e657 = local_31;
                if (_e657) {
                    local_32 = i.uv.y < 1.5;
                } else {
                    local_32 = false;
                }
                bool _e665 = local_32;
                if (_e665) {
                    local_33 = i.uv.y > 0.5;
                } else {
                    local_33 = false;
                }
                bool _e673 = local_33;
                float ledge = metal::abs(metal::fract(i.uv.y + 0.5) - 0.5) - (_e673 ? 0.05 : 0.022);
                metal::float3 _e678 = wall;
                wall = _e678 * (1.0 + (metal::smoothstep(px_3, -(px_3), ledge) * 0.1));
                metal::float2 bpx = metal::float2(fw.x * 6.0, fw.y * 9.0);
                float show = near_1 * (1.0 - metal::smoothstep(0.18, 0.45, metal::max(bpx.x, bpx.y)));
                if (show > 0.0) {
                    metal::float2 brick = i.uv * metal::float2(6.0, 9.0);
                    float course = metal::floor(brick.y);
                    float shove = brick.x + ((0.5 * metal::fract(course * 0.5)) * 2.0);
                    metal::float2 bond = metal::float2(metal::fract(shove), metal::fract(brick.y));
                    float joint = metal::max(metal::smoothstep(0.03 + bpx.x, 0.03, metal::min(bond.x, 1.0 - bond.x)), metal::smoothstep(0.06 + bpx.y, 0.06, metal::min(bond.y, 1.0 - bond.y)));
                    metal::float3 _e745 = wall;
                    float _e748 = hash(metal::float2(metal::floor(shove), course));
                    wall = _e745 * (1.0 + (show * ((0.1 * (_e748 - 0.5)) - (0.13 * joint))));
                }
            }
            metal::float2 _e760 = half_size;
            float _e761 = pane(q_5, _e760, r_2);
            float inside_1 = metal::smoothstep(px_3 * 0.6, -(px_3) * 0.6, _e761);
            if (!(curtain)) {
                float trim = metal::smoothstep(px_3 * 0.6, -(px_3) * 0.6, _e761 - 0.07) - inside_1;
                metal::float3 _e778 = wall;
                wall = metal::mix(_e778, metal::mix(shell, metal::float3(0.92, 0.86, 0.76), 0.6), trim * 0.75);
                if (DETAIL) {
                    float _e793 = half_size.y;
                    local_34 = q_5.y < (0.05 - _e793);
                } else {
                    local_34 = false;
                }
                bool _e798 = local_34;
                if (_e798) {
                    float _e800 = half_size.y;
                    float _e807 = half_size.x;
                    float _e813 = pane(q_5 + metal::float2(0.0, _e800 + 0.055), metal::float2(_e807 + 0.07, 0.035), 0.02);
                    metal::float3 _e814 = wall;
                    wall = metal::mix(_e814, metal::mix(shell, metal::float3(0.95, 0.88, 0.76), 0.7), metal::smoothstep(px_3 * 0.6, -(px_3) * 0.6, _e813));
                }
            } else {
                metal::float3 _e828 = base;
                wall = metal::mix(_e828, metal::float3(0.86, 0.88, 0.86), 0.35);
            }
            if (inside_1 > 0.0) {
                metal::float3 side_4 = metal::float3(-(i.normal.y), i.normal.x, 0.0) * metal::rsqrt(metal::max(metal::dot(i.normal.xy, i.normal.xy), 0.000001));
                float sink = (curtain ? 0.025 : 0.1) * (1.0 - metal::smoothstep(0.1, 0.28, px_3));
                p = q_5;
                clear = inside_1;
                if (DETAIL) {
                    local_35 = sink > 0.0;
                } else {
                    local_35 = false;
                }
                bool _e872 = local_35;
                if (_e872) {
                    metal::float3 _e873 = n;
                    float ln = metal::dot(l_2, _e873);
                    metal::float2 _e875 = p;
                    metal::float3 _e881 = n;
                    p = _e875 - (metal::clamp(metal::float2(metal::dot(v_13, side_4), v_13.z * 0.8) / metal::float2(metal::max(metal::dot(v_13, _e881), 0.22)), metal::float2(-1.5), metal::float2(1.5)) * sink);
                    float _e894 = clear;
                    metal::float2 _e900 = p;
                    metal::float2 _e901 = half_size;
                    float _e902 = pane(_e900, _e901, r_2);
                    clear = _e894 * metal::smoothstep(px_3 * 0.6, -(px_3) * 0.6, _e902);
                    metal::float2 _e914 = p;
                    metal::float2 _e926 = half_size;
                    float _e927 = pane(_e914 + ((metal::float2(metal::dot(l_2, side_4), l_2.z * 0.8) / metal::float2(metal::max(ln, 0.25))) * sink), _e926, r_2);
                    sun = metal::smoothstep((px_3 * 0.6) + 0.02, (-(px_3) * 0.6) - 0.02, _e927) * metal::step(0.0, ln);
                }
                if (curtain) {
                    metal::float3 _e932 = glass;
                    metal::float3 _e933 = base;
                    float _e938 = p.y;
                    glass = metal::mix(_e932, _e933 * 0.42, metal::smoothstep(px_3, -(px_3), metal::abs(_e938 + 0.36) - 0.05) * 0.5);
                    metal::float3 _e948 = glow;
                    float _e950 = clear;
                    float _e955 = frame.lamp_b.w;
                    glow = _e948 + (((((lamp_1 * lit) * _e950) * _e955) * sharp) * (0.8 + (0.4 * h2_)));
                } else {
                    if (DETAIL) {
                        float _e969 = p.y;
                        float _e971 = half_size.y;
                        float _e977 = half_size.y;
                        float blind = (metal::step(0.42, h2_) * metal::smoothstep(-(px_3), px_3, _e969 - (_e971 - (((0.08 + (0.5 * h3_)) * _e977) * 2.0)))) * (street ? 0.0 : 1.0);
                        metal::float3 _e989 = glass;
                        glass = metal::mix(_e989, metal::mix(metal::float3(0.78, 0.7, 0.58), metal::float3(0.62, 0.5, 0.42), metal::step(0.7, h3_)), blind * 0.72);
                        float _e1005 = p.y;
                        float _e1010 = p.x;
                        if (!(street)) {
                            local_36 = h3_ > 0.5;
                        } else {
                            local_36 = true;
                        }
                        bool _e1018 = local_36;
                        float bar = metal::min(metal::abs(_e1005 - 0.01), _e1018 ? metal::abs(_e1010) : 10.0);
                        metal::float3 _e1022 = glass;
                        glass = metal::mix(_e1022, metal::float3(0.7, 0.63, 0.53), (metal::smoothstep(px_3 * 0.6, -(px_3) * 0.6, bar - 0.014) * 0.75) * (1.0 - metal::smoothstep(0.05, 0.12, px_3)));
                        metal::float3 _e1044 = glow;
                        float _e1046 = clear;
                        float _e1051 = frame.lamp_b.w;
                        metal::float2 _e1059 = p;
                        glow = _e1044 + ((((((lamp_1 * lit) * _e1046) * _e1051) * (1.0 - (0.35 * blind))) * sharp) * (0.85 + (0.7 * (0.5 - metal::clamp(metal::length(_e1059 - metal::float2(0.0, 0.12)) * 1.6, 0.0, 1.0)))));
                    } else {
                        metal::float3 _e1078 = glow;
                        float _e1080 = clear;
                        float _e1085 = frame.lamp_b.w;
                        glow = _e1078 + ((((lamp_1 * lit) * _e1080) * _e1085) * sharp);
                    }
                }
                float _e1090 = p.y;
                float _e1097 = p.y;
                float _e1099 = half_size.y;
                metal::float3 reveal = shell * metal::mix(0.5, 1.0, metal::smoothstep(0.12, -0.12, _e1090 - q_5.y) * metal::step(_e1097, -(_e1099) + r_2));
                metal::float3 _e1108 = glass;
                float _e1109 = sun;
                glass = _e1108 * metal::mix(1.0, metal::mix(0.55, 1.0, _e1109), 1.0 - night);
                metal::float3 _e1118 = wall;
                metal::float3 _e1119 = glass;
                float _e1120 = clear;
                wall = metal::mix(_e1118, metal::mix(reveal, _e1119, _e1120), inside_1);
                float _e1123 = gloss;
                float _e1124 = clear;
                gloss = metal::mix(_e1123, 0.6, _e1124 * sharp);
                metal::float3 _e1128 = n;
                n = metal::normalize(_e1128 + (((metal::float3(0.0, 0.0, 0.1) + ((side_4 * (h2_ - 0.5)) * (curtain ? 0.05 : 0.0))) * inside_1) * sharp));
                metal::float3 _e1145 = n;
                float fr = metal::pow(1.0 - metal::max(metal::dot(_e1145, v_13), 0.0), 3.0);
                metal::float3 _e1153 = glow;
                metal::float4 _e1156 = frame.sky_color;
                float _e1158 = clear;
                glow = _e1153 + (((((_e1156.xyz * _e1158) * sharp) * (1.0 - night)) * fr) * (curtain ? 0.28 : 0.12));
            }
            metal::float3 _e1170 = wall;
            base = metal::mix(average, _e1170, sharp);
        } else {
            base = average;
        }
        metal::float3 _e1172 = glow;
        float _e1173 = dusk;
        float _e1181 = frame.lamp_b.w;
        glow = _e1172 + (((((lamp_1 * _e1173) * cover_1) * 0.29) * _e1181) * (1.0 - sharp));
        if (DETAIL) {
            local_37 = storeys_1 > 0.0;
        } else {
            local_37 = false;
        }
        bool _e1193 = local_37;
        if (_e1193) {
            metal::float3 _e1194 = base;
            base = _e1194 * metal::mix(0.8, 1.0, metal::smoothstep(0.0, 3.2 * i.kit.w, i.world.z));
        }
    }
    if (i.material == 8u) {
        metal::float3 _e1210 = n;
        metal::float4 _e1213 = frame.sun_dir;
        float soft = 0.5 + (0.5 * metal::dot(_e1210, metal::normalize(_e1213.xyz + metal::float3(0.0, 0.0, 0.25))));
        metal::float3 _e1226 = n;
        float rim_1 = metal::pow(1.0 - metal::max(metal::dot(_e1226, v_13), 0.0), 2.5);
        metal::float3 lo = metal::mix(metal::float3(0.7, 0.74, 0.86), metal::float3(0.16, 0.19, 0.32), night);
        metal::float3 hi = metal::mix(metal::float3(1.0, 0.99, 0.965), metal::float3(0.42, 0.46, 0.62), night);
        metal::float4 _e1269 = frame.sun_color;
        cc = metal::mix(lo, hi, (metal::smoothstep(0.05, 0.95, soft) * metal::mix(0.62, 1.0, i.color.w)) + (rim_1 * 0.22)) * metal::mix(metal::float3(1.0), metal::normalize(_e1269.xyz + metal::float3(0.6)) * 1.73, 0.3);
        metal::float3 _e1281 = cc;
        float _e1285 = frame.fall.x;
        cc = _e1281 * (1.0 - (_e1285 * 0.18));
        metal::float3 _e1291 = cc;
        return fs_mainOutput { metal::float4(_e1291, 1.0) * i.opacity };
    }
    if (i.cut.x > 0.0) {
        local_38 = !(sliced);
    } else {
        local_38 = false;
    }
    bool _e1304 = local_38;
    if (_e1304) {
        float _e1310 = frame.viewport.z;
        float fade_1 = i.cut.x * metal::smoothstep(_e1310 * 0.45, 0.0, i.cut.y);
        metal::float3 _e1318 = base;
        base = metal::mix(_e1318, metal::float3(0.74, 0.6, 0.45), fade_1 * 0.65);
        metal::float3 _e1326 = glow;
        glow = _e1326 * (1.0 - fade_1);
        float _e1330 = gloss;
        gloss = _e1330 * (1.0 - fade_1);
    }
    metal::float3 _e1334 = n;
    n = metal::normalize(_e1334 + (metal::float3(_e70.zw - metal::float2(0.5), (_e70.x - 0.5) * 0.5) * 0.2));
    metal::float3 _e1349 = base;
    base = _e1349 * (0.95 + (_e70.y * 0.1));
    if (i.material == 12u) {
        float a_4 = ((0.05 + (0.17 * metal::smoothstep(0.1, 0.92, i.uv.x))) * (1.0 - metal::smoothstep(0.95, 1.0, i.uv.x))) * metal::mix(1.0, 0.55, night);
        return fs_mainOutput { (metal::float4(metal::mix(i.color.xyz, metal::float3(0.42, 0.48, 0.66), night), 1.0) * a_4) * i.opacity };
    }
    if (i.material == 10u) {
        gloss = 1.2;
        metal::float3 _e1396 = glow;
        metal::float4 _e1399 = frame.sky_color;
        metal::float3 _e1401 = n;
        float _e1423 = n.z;
        glow = _e1396 + (((_e1399.xyz * (0.03 + (0.34 * metal::pow(1.0 - metal::max(metal::dot(_e1401, v_13), 0.0), 2.5)))) * (1.0 - night)) + ((metal::float3(0.62, 0.3472, 0.124000005) * night) * (1.0 - (0.5 * metal::max(_e1423, 0.0)))));
    }
    if (i.material == 13u) {
        metal::float3 _e1436 = glow;
        metal::float3 _e1437 = base;
        metal::float3 _e1438 = n;
        metal::float3 _e1455 = n;
        glow = _e1436 + (night * ((_e1437 * (0.22 + (0.5 * metal::pow(1.0 - metal::max(metal::dot(_e1438, v_13), 0.0), 1.6)))) + (metal::float3(0.1428, 0.1768, 0.272) * metal::pow(1.0 - metal::max(metal::dot(_e1455, v_13), 0.0), 3.0))));
    }
    if (i.material == 11u) {
        float _e1473 = frame.env.x;
        float beat = metal::fract((_e1473 * 0.62) + (i.seed * 0.37));
        metal::float3 _e1481 = glow;
        metal::float3 _e1482 = base;
        glow = _e1481 + ((_e1482 * (0.15 + ((3.0 * metal::smoothstep(0.0, 0.06, beat)) * metal::smoothstep(0.3, 0.1, beat)))) * metal::mix(0.4, 1.0, night));
    }
    if (i.material == 7u) {
        metal::float3 _e1503 = glow;
        metal::float3 _e1504 = base;
        glow = _e1503 + (_e1504 * ((night * 1.5) + 0.12));
    }
    float _e1514 = frame.env.w;
    float _e1516 = n.z;
    float snow = (_e1514 * metal::smoothstep(0.35, 0.75, _e1516 + ((_e70.x - 0.5) * 0.5))) * metal::step(0.0, i.seed);
    metal::float3 _e1531 = base;
    base = metal::mix(_e1531, metal::float3(0.9, 0.93, 0.97), snow);
    metal::float3 _e1537 = base;
    float _e1541 = frame.env.z;
    base = _e1537 * (1.0 - (_e1541 * 0.22));
    float _e1547 = gloss;
    float _e1551 = frame.env.z;
    gloss = _e1547 + (_e1551 * 0.35);
    metal::float3 _e1555 = base;
    base = metal::mix(_e1555, i.mark.xyz * i.mark.xyz, i.mark.w * 0.62);
    metal::float3 _e1566 = glow;
    glow = _e1566 + (((i.mark.xyz * i.mark.xyz) * i.mark.w) * 0.16);
    metal::float3 _e1578 = n;
    float nl = metal::dot(_e1578, l_2);
    if (!((i.seed < 0.0))) {
        local_39 = i.seed >= 1000.0;
    } else {
        local_39 = true;
    }
    bool pinned = local_39;
    if (!(pinned)) {
        local_40 = nl > -0.45;
    } else {
        local_40 = false;
    }
    bool _e1599 = local_40;
    if (_e1599) {
        metal::float3 _e1601 = n;
        float _e1605 = shadow_narrow(i.world + (_e1601 * 2.4), frame, shadow_tex, shadow_smp);
        float _e1609 = frame.signs.w;
        sh = metal::mix(_e1605, 0.6, _e1609);
    }
    float _e1612 = sh;
    float _e1615 = cloud_shade(i.world.xy, frame, grain_tex, grain_smp);
    float _e1616 = local_sun;
    sh = _e1612 * (_e1615 * _e1616);
    float wrap = metal::clamp((nl + 0.3) / 1.3, 0.0, 1.0);
    float _e1627 = sh;
    float key = (wrap * wrap) * metal::mix(0.3, 1.0, _e1627);
    float _e1637 = sh;
    float term = (metal::exp((-(nl) * nl) * 14.0) * _e1637) * 0.22;
    metal::float3 _e1643 = n;
    metal::float4 _e1648 = occlusion(i.world.xy + (_e1643.xy * 7.0), frame, occl_tex, occl_smp);
    float crowd = 1.0 - ((pinned ? 0.15 : 0.62) * metal::smoothstep(-4.0, 34.0, _e1648.w - i.world.z));
    float _e1663 = local_ao;
    float ao = (baked * crowd) * _e1663;
    metal::float4 _e1667 = frame.bounce_color;
    metal::float4 _e1671 = frame.sky_color;
    float _e1674 = n.z;
    metal::float3 sky = metal::mix(_e1667.xyz, _e1671.xyz, (_e1674 * 0.5) + 0.5);
    metal::float3 bounce = ((_e1648.xyz * (1.0 - (baked * 0.4))) * 0.5) * ((i.material == 9u) ? (1.0 - night) : 1.0);
    metal::float3 _e1696 = base;
    metal::float4 _e1699 = frame.sun_color;
    c = _e1696 * ((_e1699.xyz * (metal::float3(key) + (term * metal::float3(1.0, 0.45, 0.25)))) + ((sky + (bounce * sky)) * ao));
    metal::float3 hv = metal::normalize(l_2 + v_13);
    metal::float3 _e1717 = c;
    metal::float4 _e1720 = frame.sun_color;
    metal::float3 _e1722 = n;
    float _e1729 = gloss;
    float _e1731 = sh;
    c = _e1717 + (((_e1720.xyz * metal::pow(metal::max(metal::dot(_e1722, hv), 0.0), 22.0)) * _e1729) * _e1731);
    metal::float3 _e1734 = n;
    float fres = metal::pow(1.0 - metal::max(metal::dot(_e1734, v_13), 0.0), 3.5);
    metal::float3 _e1742 = c;
    metal::float4 _e1745 = frame.sky_color;
    c = _e1742 + (((_e1745.xyz * fres) * 0.16) * ao);
    bool leafy = i.material == 9u;
    if (night > 0.0) {
        local_41 = !(pinned);
    } else {
        local_41 = false;
    }
    bool _e1761 = local_41;
    if (_e1761) {
        local_42 = !(leafy);
    } else {
        local_42 = false;
    }
    bool _e1766 = local_42;
    if (_e1766) {
        metal::float3 _e1767 = c;
        metal::float3 _e1768 = base;
        metal::float4 _e1771 = frame.street;
        float _e1783 = frame.params.w;
        float _e1791 = n.z;
        c = _e1767 + ((((_e1768 * _e1771.xyz) * night) * metal::exp(-(metal::max(i.world.z, 0.0)) / metal::mix(24.0, 46.0, _e1783))) * (1.0 - (0.7 * metal::abs(_e1791))));
    }
    metal::float3 _e1799 = c;
    metal::float4 _e1802 = frame.sun_color;
    float _e1808 = frame.far.w;
    c = _e1799 + (((((_e1802.xyz * fres) * _e1808) * night) * baked) * (leafy ? 0.25 : 1.0));
    if (pinned) {
        metal::float3 _e1817 = c;
        metal::float3 _e1818 = base;
        float _e1822 = frame.signs.x;
        c = _e1817 + ((_e1818 * _e1822) * night);
    }
    metal::float3 _e1826 = c;
    metal::float3 _e1827 = glow;
    c = _e1826 + _e1827;
    metal::float3 _e1829 = c;
    metal::float3 _e1830 = c;
    metal::float3 _e1837 = c;
    c = (_e1829 * (metal::float3(1.0) + (_e1830 * 0.1))) / (metal::float3(1.0) + (_e1837 * 0.42));
    metal::float3 _e1844 = c;
    c = metal::pow(metal::max(_e1844, metal::float3(0.0)), metal::float3(0.45454547)) * 1.06;
    metal::float3 _e1853 = c;
    metal::float3 _e1860 = c;
    float _e1864 = frame.near.w;
    c = metal::max(metal::mix(metal::float3(metal::dot(_e1853, metal::float3(0.3, 0.59, 0.11))), _e1860, _e1864), metal::float3(0.0));
    metal::float3 _e1869 = c;
    float grey = metal::dot(_e1869, metal::float3(0.3, 0.59, 0.11));
    metal::float3 _e1875 = c;
    float _e1890 = frame.sky.w;
    c = metal::mix(_e1875, metal::float3(grey) * metal::mix(metal::float3(0.92, 0.93, 0.98), metal::float3(0.75, 0.8, 0.95), night), (_e1890 * 0.55) * (1.0 - metal::min(1.0, i.mark.w * 4.0)));
    metal::float3 _e1903 = c;
    return fs_mainOutput { metal::float4(_e1903, 1.0) * i.opacity };
}
