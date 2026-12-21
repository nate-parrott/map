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
    bool local_8 = {};
    bool local_9 = {};
    bool local_10 = {};
    float code = draw.misc.w;
    if (code <= 0.0) {
        return true;
    }
    float row = metal::floor(code / 16384.0);
    float col = metal::floor((code - (row * 16384.0)) / 128.0);
    metal::float2 q_1 = (p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - metal::float2(col, row);
    if (q_1.x >= 0.0) {
        local_8 = q_1.y >= 0.0;
    } else {
        local_8 = false;
    }
    bool _e35 = local_8;
    if (_e35) {
        local_9 = q_1.x < 1.0;
    } else {
        local_9 = false;
    }
    bool _e42 = local_9;
    if (_e42) {
        local_10 = q_1.y < 1.0;
    } else {
        local_10 = false;
    }
    bool _e49 = local_10;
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
    metal::float3 p_2,
    metal::float2 o_1,
    constant Frame& frame,
    metal::depth2d<float, metal::access::sample> shadow_tex,
    metal::sampler shadow_smp
) {
    float _e8 = frame.sun_dir.w;
    float _e12 = shadow_tex.sample_compare(shadow_smp, p_2.xy + (o_1 * _e8), p_2.z);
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
    metal::float3 p_6 = (_e10 * metal::float4(world, 1.0)).xyz;
    float _e18 = shadow_tap(p_6, metal::float2(-1.4, -0.5), frame, shadow_tex, shadow_smp);
    float _e22 = shadow_tap(p_6, metal::float2(0.5, -1.4), frame, shadow_tex, shadow_smp);
    float _e27 = shadow_tap(p_6, metal::float2(1.4, 0.5), frame, shadow_tex, shadow_smp);
    float _e32 = shadow_tap(p_6, metal::float2(-0.5, 1.4), frame, shadow_tex, shadow_smp);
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
    metal::float3 p_7 = (_e17 * metal::float4(world_1, 1.0)).xyz;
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
                    float _e48 = shadow_tap(p_7, metal::float2(_e35 + (_e36 * 0.35), _e40 - (_e41 * 0.35)) * 3.6, frame, shadow_tex, shadow_smp);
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

metal::float3 model_whole(
    VIn v_1,
    constant Frame& frame,
    constant Draw& draw
) {
    bool local_11 = {};
    metal::float3 p_3 = {};
    metal::float2 xy_3 = {};
    bool _e3 = in_part(v_1.ipos.xy, draw);
    if (!(_e3)) {
        return metal::float3(0.0);
    }
    metal::float3 safe = metal::max(v_1.idims.xyz, metal::float3(0.001));
    bool late = metal::floor(v_1.iextra.y) == 5.0;
    float _e29 = frame.params.x;
    if (!(late)) {
        local_11 = metal::floor(v_1.iextra.y) == 6.0;
    } else {
        local_11 = true;
    }
    bool _e42 = local_11;
    float fit = _e42 ? metal::mix(metal::fract(v_1.iextra.y), 1.0, metal::smoothstep(late ? 17.0 : 14.0, late ? 18.0 : 15.6, _e29)) : 1.0;
    float _e53 = draw.size.z;
    float _e60 = draw.size.y;
    float _e65 = draw.size.w;
    metal::float3 dims = ((((fit * BUILDING_BASE) * metal::pow(safe / metal::float3(10.0), metal::float3(_e53))) * _e60) * metal::float3(0.5, 0.5, _e65)) * metal::step(metal::float3(0.002), v_1.idims.xyz);
    float _e85 = draw.size.x;
    metal::float3 detail = ((static_cast<metal::float3>(v_1.offset.xyz) / metal::float3(256.0)) * _e85) * v_1.idims.w;
    float _e92 = grow_factor(v_1.ipos.w, frame, draw);
    float _e109 = frame.rise.x;
    p_3 = (((v_1.anchor.xyz * dims) + detail) + metal::float3(0.0, dims.y, 0.0)) * metal::float3(metal::float2(metal::mix(_e92, 0.76 + (0.24 * _e92), _e109)), _e92);
    float kind = metal::floor(v_1.iextra.y);
    float t_1 = frame.env.x;
    float ph = metal::fract(v_1.iextra.y) * 6.2832;
    if (kind == 2.0) {
        float r = metal::sin((t_1 * 1.3) + ph) * 0.09;
        float q_2 = metal::sin((t_1 * 0.9) + (ph * 1.7)) * 0.05;
        float _e144 = p_3.x;
        float _e146 = p_3.y;
        float _e148 = p_3.z;
        float _e152 = p_3.z;
        float _e154 = p_3.y;
        float _e158 = p_3.x;
        p_3 = metal::float3(_e144, _e146 - (_e148 * r), ((_e152 + (_e154 * r)) + (_e158 * q_2)) + ((metal::sin((t_1 * 1.1) + ph) * 0.35) * v_1.idims.w));
    } else {
        if (kind == 3.0) {
            float _e175 = p_3.z;
            float _e177 = p_3.y;
            p_3.z = _e175 + (metal::abs(_e177) * ((metal::sin((t_1 * 9.0) + ph) * 0.55) + 0.15));
        } else {
            if (kind == 4.0) {
                float k = 1.0 + (0.05 * metal::sin(t_1 * 3.0));
                metal::float3 _e198 = p_3;
                float _e202 = p_3.z;
                p_3 = metal::float3(_e198.xy * k, _e202);
            }
        }
    }
    float _e205 = p_3.z;
    p_3.z = _e205 + v_1.iextra.x;
    float c_1 = metal::cos(v_1.ipos.z);
    float s_2 = metal::sin(v_1.ipos.z);
    metal::float2 _e217 = tile_to_world(v_1.ipos.xy, draw);
    float _e219 = p_3.x;
    float _e222 = p_3.y;
    float _e226 = p_3.x;
    float _e229 = p_3.y;
    xy_3 = _e217 + metal::float2((_e219 * c_1) - (_e222 * s_2), (_e226 * s_2) + (_e229 * c_1));
    if (kind == 1.0) {
        metal::float2 _e237 = xy_3;
        float _e250 = p_3.z;
        float _e257 = frame.sky.z;
        xy_3 = _e237 + (((metal::float2(metal::sin((t_1 * 1.4) + ph), metal::cos((t_1 * 1.1) + (ph * 1.3))) * _e250) * 0.035) * _e257);
    }
    metal::float2 _e260 = xy_3;
    float _e262 = p_3.z;
    return metal::float3(_e260, _e262);
}

float cut_height(
    VIn v_2,
    constant Frame& frame
) {
    bool local_12 = {};
    float _e4 = frame.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_12 = v_2.idims.z <= 0.0;
    } else {
        local_12 = true;
    }
    bool _e15 = local_12;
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
    float c_2 = metal::cos(v_4.ipos.z);
    float s_3 = metal::sin(v_4.ipos.z);
    return metal::float3((v_4.normal.x * c_2) - (v_4.normal.y * s_3), (v_4.normal.x * s_3) + (v_4.normal.y * c_2), v_4.normal.z);
}

metal::float3 model_color(
    VIn v_5
) {
    metal::float3 c_3 = v_5.color.xyz * metal::mix(metal::float3(1.0), v_5.itint.xyz, v_5.color.w);
    return ((c_3 * c_3) * ((c_3 * 0.305306) + metal::float3(0.682171))) + (c_3 * 0.012523);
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
    metal::float2 uv_2 = metal::float2(_e11, _e15) + ((p_4 * _e20) * metal::float2(1.0, -1.3333334));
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
    metal::float2 p_5
) {
    return metal::fract(metal::sin(metal::dot(p_5, metal::float2(12.9898, 78.233))) * 43758.547);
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
    metal::float3 _e2 = model_whole(v, frame, draw);
    float _e6 = grow_factor(v.ipos.w, frame, draw);
    float _e13 = frame.rise.x;
    o.opacity = metal::mix(1.0, metal::smoothstep(0.0, 0.85, _e6), _e13);
    float _e16 = cut_height(v, frame);
    o.world = metal::float3(_e2.xy, metal::min(_e2.z, _e16));
    float _e30 = o.world.z;
    o.cut = metal::float2((_e2.z > _e16) ? 1.0 : 0.0, _e16 - _e30);
    metal::float2 _e35 = tile_to_world(v.ipos.xy, draw);
    float _e36 = height_at(_e35, frame, elevation_tex, elevation_sampler);
    metal::float3 _e38 = o.world;
    float _e40 = height_at(_e38.xy, frame, elevation_tex, elevation_sampler);
    float _e49 = o.world.z;
    float lift = metal::mix(_e40, _e36, metal::smoothstep(0.0, metal::max(3.0, metal::abs(_e40 - _e36) * 2.0), _e49));
    metal::float3 _e54 = o.world;
    metal::float3 raised = _e54 + metal::float3(0.0, 0.0, lift);
    metal::float4x4 _e62 = frame.view_proj;
    o.pos = _e62 * metal::float4(raised, 1.0);
    metal::float3 _e67 = model_normal(v);
    o.normal = _e67;
    metal::float3 _e69 = model_color(v);
    o.color = metal::float4(_e69, v.normal.w);
    o.material = naga_f2u32((v.anchor.w * 127.0) + 0.5);
    uv = static_cast<metal::float2>(v.uv) / metal::float2(256.0);
    float _e89 = o.cut.x;
    if (_e89 > 0.0) {
        float _e93 = uv.y;
        uv.y = _e93 * (_e16 / _e2.z);
    }
    uint _e98 = o.material;
    if (!((_e98 == 1u))) {
        uint _e105 = o.material;
        local = _e105 == 5u;
    } else {
        local = true;
    }
    bool _e109 = local;
    if (_e109) {
        metal::float2 _e110 = uv;
        uv = _e110 * metal::float2(static_cast<float>(v.iparams.x), static_cast<float>(v.iparams.z));
    }
    uint _e120 = o.material;
    if (!((_e120 == 2u))) {
        uint _e127 = o.material;
        local_1 = _e127 == 6u;
    } else {
        local_1 = true;
    }
    bool _e131 = local_1;
    if (_e131) {
        metal::float2 _e132 = uv;
        uv = _e132 * metal::float2(static_cast<float>(v.iparams.y), static_cast<float>(v.iparams.z));
    }
    uint _e142 = o.material;
    if (!((_e142 == 5u))) {
        uint _e149 = o.material;
        local_2 = _e149 == 6u;
    } else {
        local_2 = true;
    }
    bool _e153 = local_2;
    if (_e153) {
        o.material = 4u;
    }
    o.mark = metal::float4(v.itint.xyz, 1.0 - v.itint.w);
    metal::float2 _e165 = uv;
    o.uv = _e165;
    o.seed = static_cast<float>(v.iparams.w);
    if (v.iparams.x >= 253u) {
        if (v.iparams.x == 255u) {
            o.seed = -1.0;
        } else {
            float _e181 = o.seed;
            o.seed = _e181 + 1000.0;
        }
        metal::float4x4 _e186 = frame.view_proj;
        metal::float4 _e189 = frame.eye;
        metal::float4 toward = _e186 * metal::float4(raised + (metal::normalize(_e189.xyz - raised) * ((v.iparams.x == 255u) ? 110.0 : ((v.iparams.x == 254u) ? 46.0 : 4.0))), 1.0);
        float _e218 = o.pos.w;
        o.pos.z = (toward.z / toward.w) * _e218;
    }
    VOut _e220 = o;
    const auto _tmp = _e220;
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
    bool local_3 = {};
    float gloss = 0.1;
    metal::float3 glow = metal::float3(0.0);
    bool local_4 = {};
    bool local_5 = {};
    metal::float2 q = {};
    metal::float2 half_size = metal::float2(0.27, 0.31);
    metal::float3 glass = {};
    metal::float3 wall = {};
    metal::float3 cc = {};
    bool local_6 = {};
    bool local_7 = {};
    float sh = 1.0;
    metal::float3 c = {};
    n = metal::normalize(i.normal);
    metal::float4 _e6 = frame.eye;
    metal::float3 v_6 = metal::normalize(_e6.xyz - i.world);
    base = i.color.xyz;
    if (i.cut.x > 0.999) {
        local_3 = i.cut.y < 0.02;
    } else {
        local_3 = false;
    }
    bool sliced = local_3;
    if (sliced) {
        n = metal::float3(0.0, 0.0, 1.0);
        base = metal::mix(i.mark.xyz * i.mark.xyz, metal::float3(0.66, 0.52, 0.38), 0.62);
    }
    float baked = sliced ? 1.0 : i.color.w;
    float night = frame.env.y;
    metal::float2 fw = metal::fwidth(i.uv);
    if (i.material >= 1u) {
        local_4 = i.material <= 4u;
    } else {
        local_4 = false;
    }
    bool _e65 = local_4;
    if (_e65) {
        local_5 = !(sliced);
    } else {
        local_5 = false;
    }
    bool _e70 = local_5;
    if (_e70) {
        metal::float2 cell = metal::floor(i.uv);
        q = metal::fract(i.uv) - metal::float2(0.5, 0.48);
        if (i.material == 4u) {
            half_size = metal::float2(0.42, 0.43);
        }
        metal::float2 _e91 = q;
        metal::float2 _e93 = half_size;
        metal::float2 e = (metal::abs(_e91) - _e93) + metal::float2(0.09);
        float d = (metal::length(metal::max(e, metal::float2(0.0))) + metal::min(metal::max(e.x, e.y), 0.0)) - 0.09;
        float px = metal::max(metal::max(fw.x, fw.y), 0.0001);
        float sharp = 1.0 - metal::smoothstep(0.35, 0.75, px);
        float inside = metal::smoothstep(px * 0.6, -(px) * 0.6, d);
        float frame_band = metal::smoothstep(px * 0.6, -(px) * 0.6, d - 0.085) - inside;
        float _e138 = hash(cell + metal::float2(i.seed * 3.1));
        float _e148 = q.y;
        glass = metal::mix(metal::float3(0.075, 0.13, 0.19), metal::float3(0.16, 0.27, 0.36), metal::clamp(_e148 + 0.5, 0.0, 1.0));
        metal::float3 _e156 = glass;
        glass = metal::mix(_e156, metal::float3(0.95, 0.6, 0.2), metal::step(0.84, _e138) * 0.75);
        float _e169 = frame.lamp_a.w;
        float lit = metal::step(1.0 - (_e169 * ((i.material == 4u) ? 0.71 : 1.0)), _e138) * night;
        if (i.material == 4u) {
            metal::float3 _e184 = base;
            float _e192 = q.y;
            glass = metal::mix(_e184 * 0.55, metal::float3(0.32, 0.55, 0.68), metal::clamp((0.25 + _e192) + (_e138 * 0.45), 0.0, 1.0));
        }
        metal::float3 _e202 = glass;
        float _e204 = q.y;
        glass = _e202 * (1.0 - (0.45 * metal::smoothstep(0.1, 0.33, _e204)));
        float cover = (i.material == 4u) ? 0.66 : 0.3;
        metal::float3 _e219 = base;
        metal::float3 _e220 = base;
        wall = metal::mix(_e219, metal::mix(_e220, metal::float3(0.92, 0.86, 0.76), 0.6), frame_band * ((i.material == 4u) ? 0.0 : 0.8));
        metal::float3 _e236 = wall;
        metal::float3 _e237 = glass;
        wall = metal::mix(_e236, _e237, inside);
        metal::float3 _e239 = base;
        metal::float3 _e240 = glass;
        metal::float3 _e242 = wall;
        base = metal::mix(metal::mix(_e239, _e240, cover), _e242, sharp);
        metal::float4 _e246 = frame.lamp_a;
        metal::float4 _e250 = frame.lamp_b;
        metal::float3 lamp = metal::mix(_e246.xyz, _e250.xyz, metal::fract(_e138 * 7.3));
        metal::float3 _e256 = glow;
        float _e263 = frame.lamp_b.w;
        float _e269 = frame.lamp_b.w;
        glow = _e256 + (lamp * metal::mix(((night * cover) * 0.29) * _e263, (lit * inside) * _e269, sharp));
        float _e274 = gloss;
        gloss = metal::mix(_e274, 0.55, inside * sharp);
        metal::float3 _e278 = n;
        n = metal::normalize(_e278 + ((metal::float3(0.0, 0.0, 0.1) * inside) * sharp));
    }
    if (i.material == 8u) {
        metal::float3 _e290 = n;
        metal::float4 _e293 = frame.sun_dir;
        float soft = 0.5 + (0.5 * metal::dot(_e290, metal::normalize(_e293.xyz + metal::float3(0.0, 0.0, 0.25))));
        metal::float3 _e306 = n;
        float rim = metal::pow(1.0 - metal::max(metal::dot(_e306, v_6), 0.0), 2.5);
        metal::float3 lo = metal::mix(metal::float3(0.7, 0.74, 0.86), metal::float3(0.16, 0.19, 0.32), night);
        metal::float3 hi = metal::mix(metal::float3(1.0, 0.99, 0.965), metal::float3(0.42, 0.46, 0.62), night);
        metal::float4 _e349 = frame.sun_color;
        cc = metal::mix(lo, hi, (metal::smoothstep(0.05, 0.95, soft) * metal::mix(0.62, 1.0, i.color.w)) + (rim * 0.22)) * metal::mix(metal::float3(1.0), metal::normalize(_e349.xyz + metal::float3(0.6)) * 1.73, 0.3);
        metal::float3 _e361 = cc;
        float _e365 = frame.fall.x;
        cc = _e361 * (1.0 - (_e365 * 0.18));
        metal::float3 _e371 = cc;
        return fs_mainOutput { metal::float4(_e371, 1.0) * i.opacity };
    }
    if (i.cut.x > 0.0) {
        local_6 = !(sliced);
    } else {
        local_6 = false;
    }
    bool _e384 = local_6;
    if (_e384) {
        float _e390 = frame.viewport.z;
        float fade = i.cut.x * metal::smoothstep(_e390 * 0.45, 0.0, i.cut.y);
        metal::float3 _e398 = base;
        base = metal::mix(_e398, metal::float3(0.74, 0.6, 0.45), fade * 0.65);
        metal::float3 _e406 = glow;
        glow = _e406 * (1.0 - fade);
        float _e410 = gloss;
        gloss = _e410 * (1.0 - fade);
    }
    metal::float4 _e428 = grain((i.world.xy * 1.6) + metal::float2(i.world.z * 1.1, i.world.z * 1.7), frame, grain_tex, grain_smp);
    metal::float3 _e429 = n;
    n = metal::normalize(_e429 + (metal::float3(_e428.zw - metal::float2(0.5), (_e428.x - 0.5) * 0.5) * 0.2));
    metal::float3 _e444 = base;
    base = _e444 * (0.95 + (_e428.y * 0.1));
    if (i.material == 7u) {
        metal::float3 _e454 = glow;
        metal::float3 _e455 = base;
        glow = _e454 + (_e455 * ((night * 1.5) + 0.12));
    }
    float _e465 = frame.env.w;
    float _e467 = n.z;
    float snow = (_e465 * metal::smoothstep(0.35, 0.75, _e467 + ((_e428.x - 0.5) * 0.5))) * metal::step(0.0, i.seed);
    metal::float3 _e482 = base;
    base = metal::mix(_e482, metal::float3(0.9, 0.93, 0.97), snow);
    metal::float3 _e488 = base;
    float _e492 = frame.env.z;
    base = _e488 * (1.0 - (_e492 * 0.22));
    float _e498 = gloss;
    float _e502 = frame.env.z;
    gloss = _e498 + (_e502 * 0.35);
    metal::float3 _e506 = base;
    base = metal::mix(_e506, i.mark.xyz * i.mark.xyz, i.mark.w * 0.62);
    metal::float3 _e517 = glow;
    glow = _e517 + (((i.mark.xyz * i.mark.xyz) * i.mark.w) * 0.16);
    metal::float4 _e531 = frame.sun_dir;
    metal::float3 l = _e531.xyz;
    metal::float3 _e533 = n;
    float nl = metal::dot(_e533, l);
    if (!((i.seed < 0.0))) {
        local_7 = i.seed >= 1000.0;
    } else {
        local_7 = true;
    }
    bool pinned = local_7;
    if (!(pinned)) {
        metal::float3 _e550 = n;
        float _e554 = shadow_narrow(i.world + (_e550 * 2.4), frame, shadow_tex, shadow_smp);
        sh = _e554;
    }
    float _e555 = sh;
    float _e558 = cloud_shade(i.world.xy, frame, grain_tex, grain_smp);
    sh = _e555 * _e558;
    float wrap = metal::clamp((nl + 0.3) / 1.3, 0.0, 1.0);
    float _e568 = sh;
    float key = (wrap * wrap) * metal::mix(0.3, 1.0, _e568);
    float _e578 = sh;
    float term = (metal::exp((-(nl) * nl) * 14.0) * _e578) * 0.22;
    metal::float3 _e584 = n;
    metal::float4 _e589 = occlusion(i.world.xy + (_e584.xy * 7.0), frame, occl_tex, occl_smp);
    float crowd = 1.0 - ((pinned ? 0.15 : 0.62) * metal::smoothstep(-4.0, 34.0, _e589.w - i.world.z));
    float ao = baked * crowd;
    metal::float4 _e606 = frame.bounce_color;
    metal::float4 _e610 = frame.sky_color;
    float _e613 = n.z;
    metal::float3 sky = metal::mix(_e606.xyz, _e610.xyz, (_e613 * 0.5) + 0.5);
    metal::float3 bounce = (_e589.xyz * (1.0 - (baked * 0.4))) * 0.5;
    metal::float3 _e627 = base;
    metal::float4 _e630 = frame.sun_color;
    c = _e627 * ((_e630.xyz * (metal::float3(key) + (term * metal::float3(1.0, 0.45, 0.25)))) + ((sky + (bounce * sky)) * ao));
    metal::float3 hv = metal::normalize(l + v_6);
    metal::float3 _e648 = c;
    metal::float4 _e651 = frame.sun_color;
    metal::float3 _e653 = n;
    float _e660 = gloss;
    float _e662 = sh;
    c = _e648 + (((_e651.xyz * metal::pow(metal::max(metal::dot(_e653, hv), 0.0), 22.0)) * _e660) * _e662);
    metal::float3 _e665 = n;
    float fres = metal::pow(1.0 - metal::max(metal::dot(_e665, v_6), 0.0), 3.5);
    metal::float3 _e673 = c;
    metal::float4 _e676 = frame.sky_color;
    c = _e673 + (((_e676.xyz * fres) * 0.16) * ao);
    if (!(pinned)) {
        metal::float3 _e684 = c;
        metal::float3 _e685 = base;
        metal::float4 _e688 = frame.street;
        float _e700 = frame.params.w;
        float _e708 = n.z;
        c = _e684 + ((((_e685 * _e688.xyz) * night) * metal::exp(-(metal::max(i.world.z, 0.0)) / metal::mix(24.0, 46.0, _e700))) * (1.0 - (0.7 * metal::abs(_e708))));
    }
    metal::float3 _e716 = c;
    metal::float4 _e719 = frame.sun_color;
    float _e725 = frame.far.w;
    c = _e716 + ((((_e719.xyz * fres) * _e725) * night) * baked);
    if (pinned) {
        metal::float3 _e730 = c;
        metal::float3 _e731 = base;
        float _e735 = frame.signs.x;
        c = _e730 + ((_e731 * _e735) * night);
    }
    metal::float3 _e739 = c;
    metal::float3 _e740 = glow;
    c = _e739 + _e740;
    metal::float3 _e742 = c;
    metal::float3 _e743 = c;
    metal::float3 _e750 = c;
    c = (_e742 * (metal::float3(1.0) + (_e743 * 0.1))) / (metal::float3(1.0) + (_e750 * 0.42));
    metal::float3 _e757 = c;
    c = metal::pow(metal::max(_e757, metal::float3(0.0)), metal::float3(0.45454547)) * 1.06;
    metal::float3 _e766 = c;
    metal::float3 _e773 = c;
    float _e777 = frame.near.w;
    c = metal::max(metal::mix(metal::float3(metal::dot(_e766, metal::float3(0.3, 0.59, 0.11))), _e773, _e777), metal::float3(0.0));
    metal::float3 _e782 = c;
    float grey = metal::dot(_e782, metal::float3(0.3, 0.59, 0.11));
    metal::float3 _e788 = c;
    float _e803 = frame.sky.w;
    c = metal::mix(_e788, metal::float3(grey) * metal::mix(metal::float3(0.92, 0.93, 0.98), metal::float3(0.75, 0.8, 0.95), night), (_e803 * 0.55) * (1.0 - metal::min(1.0, i.mark.w * 4.0)));
    metal::float3 _e816 = c;
    return fs_mainOutput { metal::float4(_e816, 1.0) * i.opacity };
}
