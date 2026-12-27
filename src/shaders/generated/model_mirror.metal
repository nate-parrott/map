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
    metal::float3 color;
    metal::float2 uv;
    metal::float2 wall;
    float opacity;
    char _pad5[12];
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
    bool local_4 = {};
    bool local_5 = {};
    bool local_6 = {};
    float code = draw.misc.w;
    if (code <= 0.0) {
        return true;
    }
    float row = metal::floor(code / 16384.0);
    float col = metal::floor((code - (row * 16384.0)) / 128.0);
    metal::float2 q = (p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - metal::float2(col, row);
    if (q.x >= 0.0) {
        local_4 = q.y >= 0.0;
    } else {
        local_4 = false;
    }
    bool _e35 = local_4;
    if (_e35) {
        local_5 = q.x < 1.0;
    } else {
        local_5 = false;
    }
    bool _e42 = local_5;
    if (_e42) {
        local_6 = q.y < 1.0;
    } else {
        local_6 = false;
    }
    bool _e49 = local_6;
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
    uint2 loop_bound = uint2(4294967295u);
    bool loop_init = true;
    while(true) {
        if (metal::all(loop_bound == uint2(0u))) { break; }
        loop_bound -= uint2(loop_bound.y == 0u, 1u);
        if (!loop_init) {
            int _e69 = i_1;
            i_1 = as_type<int>(as_type<uint>(_e69) + as_type<uint>(1));
        }
        loop_init = false;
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
    bool local_7 = {};
    float _e4 = frame.tide.x;
    if (!((_e4 == 0.0))) {
        local_7 = v_1.ipos.w <= 0.0;
    } else {
        local_7 = true;
    }
    bool _e15 = local_7;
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
    float w_2 = 1.0 - u_2;
    return metal::float2(1.0 - ((w_2 * w_2) * w_2), 1.0 + ((0.26 * metal::sin(u_2 * 9.42478)) * w_2));
}

float snug_fit(
    VIn v_2,
    constant Frame& frame
) {
    bool local_8 = {};
    bool late_1 = metal::floor(v_2.iextra.y) == 5.0;
    float _e18 = frame.params.x;
    if (!(late_1)) {
        local_8 = metal::floor(v_2.iextra.y) == 6.0;
    } else {
        local_8 = true;
    }
    bool _e31 = local_8;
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
    bool local_9 = {};
    bool local_10 = {};
    metal::float3 p_4 = {};
    metal::float2 xy = {};
    metal::float2 _e1 = standing(v_4, frame, draw);
    float _e4 = grow_factor(v_4.ipos.w, frame, draw);
    bool _e7 = in_part(v_4.ipos.xy, draw);
    if (!(!(_e7))) {
        local_9 = _e1.x <= 0.0;
    } else {
        local_9 = true;
    }
    bool _e16 = local_9;
    if (!(_e16)) {
        local_10 = _e4 <= 0.0;
    } else {
        local_10 = true;
    }
    bool _e23 = local_10;
    if (_e23) {
        return metal::float3(0.0);
    }
    metal::float3 _e26 = model_dims(v_4, frame, draw);
    float _e36 = draw.size.x;
    float _e41 = snug_fit(v_4, frame);
    metal::float3 detail = (((static_cast<metal::float3>(v_4.offset.xyz) / metal::float3(256.0)) * _e36) * v_4.idims.w) * _e41;
    float _e59 = frame.rise.x;
    p_4 = (((v_4.anchor.xyz * _e26) + detail) + metal::float3(0.0, _e26.y, 0.0)) * metal::float3(metal::float2(metal::mix(_e4, 0.76 + (0.24 * _e4), _e59)), _e4);
    metal::float3 _e65 = p_4;
    p_4 = _e65 * ((v_4.idims.z > 0.0) ? metal::float3(metal::float2(1.5 - (0.5 * _e1.y)), _e1.y) : metal::float3(_e1.x));
    float kind = metal::floor(v_4.iextra.y);
    float t_1 = frame.env.x;
    float ph = metal::fract(v_4.iextra.y) * 6.2832;
    if (kind == 2.0) {
        float r = metal::sin((t_1 * 1.3) + ph) * 0.09;
        float q_1 = metal::sin((t_1 * 0.9) + (ph * 1.7)) * 0.05;
        float _e111 = p_4.x;
        float _e113 = p_4.y;
        float _e115 = p_4.z;
        float _e119 = p_4.z;
        float _e121 = p_4.y;
        float _e125 = p_4.x;
        p_4 = metal::float3(_e111, _e113 - (_e115 * r), ((_e119 + (_e121 * r)) + (_e125 * q_1)) + ((metal::sin((t_1 * 1.1) + ph) * 0.35) * v_4.idims.w));
    } else {
        if (kind == 3.0) {
            float _e142 = p_4.z;
            float _e144 = p_4.y;
            p_4.z = _e142 + (metal::abs(_e144) * ((metal::sin((t_1 * 9.0) + ph) * 0.55) + 0.15));
        } else {
            if (kind == 4.0) {
                float k = 1.0 + (0.05 * metal::sin(t_1 * 3.0));
                metal::float3 _e165 = p_4;
                float _e169 = p_4.z;
                p_4 = metal::float3(_e165.xy * k, _e169);
            } else {
                if (kind == 7.0) {
                    float d_1 = static_cast<float>(v_4.offset.w) / 256.0;
                    float s = (metal::sin(ph) * 0.62) * d_1;
                    metal::float3 _e182 = p_4;
                    float _e191 = draw.size.x;
                    p_4 = _e182 + (((metal::float3(s, 0.0, metal::abs(s) * 0.22) * _e191) * v_4.idims.w) * metal::step(0.01, metal::abs(d_1)));
                }
            }
        }
    }
    float _e202 = p_4.z;
    p_4.z = _e202 + v_4.iextra.x;
    float c_2 = metal::cos(v_4.ipos.z);
    float s_1 = metal::sin(v_4.ipos.z);
    metal::float2 _e214 = tile_to_world(v_4.ipos.xy, draw);
    float _e216 = p_4.x;
    float _e219 = p_4.y;
    float _e223 = p_4.x;
    float _e226 = p_4.y;
    xy = _e214 + metal::float2((_e216 * c_2) - (_e219 * s_1), (_e223 * s_1) + (_e226 * c_2));
    if (kind == 1.0) {
        metal::float2 _e234 = xy;
        float _e247 = p_4.z;
        float _e254 = frame.sky.z;
        xy = _e234 + (((metal::float2(metal::sin((t_1 * 1.4) + ph), metal::cos((t_1 * 1.1) + (ph * 1.3))) * _e247) * 0.035) * _e254);
    }
    metal::float2 _e257 = xy;
    float _e259 = p_4.z;
    return metal::float3(_e257, _e259);
}

float cut_height(
    VIn v_5,
    constant Frame& frame
) {
    bool local_11 = {};
    float _e4 = frame.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_11 = v_5.idims.z <= 0.0;
    } else {
        local_11 = true;
    }
    bool _e15 = local_11;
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
    bool local_12 = {};
    float _e4 = frame.tide.x;
    if (!((_e4 == 0.0))) {
        local_12 = v_6.idims.z <= 0.0;
    } else {
        local_12 = true;
    }
    bool _e15 = local_12;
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
    float s_2 = metal::sin(v_8.ipos.z);
    return metal::float3((v_8.normal.x * c_3) - (v_8.normal.y * s_2), (v_8.normal.x * s_2) + (v_8.normal.y * c_3), v_8.normal.z);
}

bool is_leafy(
    VIn v_9
) {
    bool local_13 = {};
    bool local_14 = {};
    bool local_15 = {};
    bool local_16 = {};
    bool local_17 = {};
    metal::float3 c_4 = v_9.color.xyz;
    if (!((metal::floor(v_9.iextra.y) == 1.0))) {
        if (v_9.idims.z <= 0.0) {
            local_14 = v_9.anchor.w < 0.004;
        } else {
            local_14 = false;
        }
        bool _e22 = local_14;
        if (_e22) {
            local_15 = v_9.color.w < 0.5;
        } else {
            local_15 = false;
        }
        bool _e30 = local_15;
        if (_e30) {
            local_16 = c_4.y > (c_4.x * 1.12);
        } else {
            local_16 = false;
        }
        bool _e39 = local_16;
        if (_e39) {
            local_17 = c_4.y > (c_4.z * 1.35);
        } else {
            local_17 = false;
        }
        bool _e48 = local_17;
        local_13 = _e48;
    } else {
        local_13 = true;
    }
    bool _e50 = local_13;
    return _e50;
}

metal::float3 model_color(
    VIn v_10
) {
    metal::float3 c_5 = v_10.color.xyz * metal::mix(metal::float3(1.0), v_10.itint.xyz, v_10.color.w);
    return ((c_5 * c_5) * ((c_5 * 0.305306) + metal::float3(0.682171))) + (c_5 * 0.012523);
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
    metal::float3 color [[user(loc0), center_perspective]];
    metal::float2 uv [[user(loc1), center_perspective]];
    metal::float2 wall [[user(loc2), flat]];
    float opacity [[user(loc3), flat]];
};
vertex vs_mainOutput vs_main(
  vs_mainInput varyings [[stage_in]]
, constant Frame& frame [[buffer(8)]]
, constant Draw& draw [[buffer(9)]]
) {
    const VIn v = { varyings.anchor, varyings.offset, varyings.normal, varyings.color, varyings.uv_1, {}, varyings.ipos, varyings.idims, varyings.itint, varyings.iparams, varyings.iextra };
    VOut o = {};
    metal::float3 w = {};
    bool local = {};
    metal::float3 c = {};
    metal::float2 uv = {};
    bool local_1 = {};
    bool local_2 = {};
    bool local_3 = {};
    metal::float3 _e2 = model_world(v, frame, draw);
    w = _e2;
    float _e6 = w.z;
    w.z = metal::max(_e6, 0.0);
    metal::float4x4 _e12 = frame.view_proj;
    metal::float3 _e13 = w;
    float _e16 = w.z;
    float _e21 = frame.env.y;
    o.pos = _e12 * metal::float4(_e13.xy, -(_e16) * metal::mix(1.35, 2.0, _e21), 1.0);
    if (!((v.iparams.x >= 254u))) {
        local = v.iparams.x == 252u;
    } else {
        local = true;
    }
    bool _e41 = local;
    if (_e41) {
        o.pos = metal::float4(2.0, 2.0, 2.0, 1.0);
    }
    metal::float3 _e48 = model_normal(v);
    uint material = naga_f2u32((v.anchor.w * 127.0) + 0.5);
    float night = frame.env.y;
    metal::float4 _e62 = frame.sun_dir;
    float wrap = metal::clamp((metal::dot(_e48, _e62.xyz) + 0.3) / 1.3, 0.0, 1.0);
    metal::float4 _e74 = frame.bounce_color;
    metal::float4 _e78 = frame.sky_color;
    metal::float3 sky = metal::mix(_e74.xyz, _e78.xyz, (_e48.z * 0.5) + 0.5);
    metal::float3 _e86 = model_color(v);
    metal::float4 _e89 = frame.sun_color;
    c = _e86 * (((_e89.xyz * wrap) * wrap) + (sky * v.normal.w));
    bool _e99 = is_leafy(v);
    if (!(_e99)) {
        metal::float3 _e101 = c;
        metal::float4 _e104 = frame.street;
        float _e111 = w.z;
        c = _e101 + (((((_e86 * _e104.xyz) * night) * 0.35) * metal::exp(-(metal::max(_e111, 0.0)) / 30.0)) * (1.0 - (0.7 * metal::abs(_e48.z))));
    }
    if (material == 7u) {
        metal::float3 _e129 = c;
        c = _e129 + (_e86 * ((night * 1.5) + 0.12));
    }
    metal::float3 _e137 = c;
    o.color = _e137;
    uv = static_cast<metal::float2>(v.uv) / metal::float2(256.0);
    if (!((material == 1u))) {
        local_1 = material == 5u;
    } else {
        local_1 = true;
    }
    bool _e152 = local_1;
    if (_e152) {
        metal::float2 _e153 = uv;
        uv = _e153 * metal::float2(static_cast<float>(v.iparams.x), static_cast<float>(v.iparams.z));
    }
    if (!((material == 2u))) {
        local_2 = material == 6u;
    } else {
        local_2 = true;
    }
    bool _e170 = local_2;
    if (_e170) {
        metal::float2 _e171 = uv;
        uv = _e171 * metal::float2(static_cast<float>(v.iparams.y), static_cast<float>(v.iparams.z));
    }
    metal::float2 _e181 = uv;
    o.uv = _e181;
    if (material >= 1u) {
        local_3 = material <= 6u;
    } else {
        local_3 = false;
    }
    bool _e190 = local_3;
    o.wall = metal::float2(_e190 ? 1.0 : 0.0, static_cast<float>(v.iparams.w));
    float _e201 = grow_factor(v.ipos.w, frame, draw);
    float _e208 = frame.rise.x;
    o.opacity = metal::mix(1.0, metal::smoothstep(0.0, 0.85, _e201), _e208);
    VOut _e211 = o;
    const auto _tmp = _e211;
    return vs_mainOutput { _tmp.pos, _tmp.color, _tmp.uv, _tmp.wall, _tmp.opacity };
}


struct fs_mainInput {
    metal::float3 color [[user(loc0), center_perspective]];
    metal::float2 uv_1 [[user(loc1), center_perspective]];
    metal::float2 wall [[user(loc2), flat]];
    float opacity [[user(loc3), flat]];
};
struct fs_mainOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment fs_mainOutput fs_main(
  fs_mainInput varyings_1 [[stage_in]]
, metal::float4 pos [[position]]
, constant Frame& frame [[buffer(8)]]
) {
    const VOut i = { pos, varyings_1.color, varyings_1.uv_1, varyings_1.wall, varyings_1.opacity };
    metal::float3 c_1 = {};
    c_1 = i.color;
    if (i.wall.x > 0.5) {
        metal::float2 q_2 = metal::abs(metal::fract(i.uv) - metal::float2(0.5));
        float _e15 = metal::fwidth(i.uv.x);
        float _e18 = metal::fwidth(i.uv.y);
        float px = metal::max(_e15, _e18);
        float sharp = 1.0 - metal::smoothstep(0.3, 0.8, px);
        float glass = metal::mix(0.3, metal::step(q_2.x, 0.3) * metal::step(q_2.y, 0.33), sharp);
        float h = metal::fract(metal::sin(metal::dot(metal::floor(i.uv) + metal::float2(i.wall.y * 3.1), metal::float2(12.9898, 78.233))) * 43758.547);
        float _e53 = frame.lamp_a.w;
        float _e57 = frame.lamp_a.w;
        float on = metal::mix(_e53, metal::step(1.0 - _e57, h), sharp);
        metal::float3 _e62 = c_1;
        metal::float3 _e63 = c_1;
        c_1 = metal::mix(_e62, _e63 * metal::float3(0.35, 0.45, 0.55), glass * 0.6);
        metal::float3 _e72 = c_1;
        metal::float4 _e75 = frame.lamp_a;
        metal::float4 _e79 = frame.lamp_b;
        float _e88 = frame.lamp_b.w;
        float _e93 = frame.env.y;
        c_1 = _e72 + ((((metal::mix(_e75.xyz, _e79.xyz, 0.5) * glass) * on) * _e88) * _e93);
    }
    metal::float3 _e96 = c_1;
    metal::float3 _e97 = c_1;
    metal::float3 _e104 = c_1;
    c_1 = (_e96 * (metal::float3(1.0) + (_e97 * 0.1))) / (metal::float3(1.0) + (_e104 * 0.42));
    metal::float3 _e111 = c_1;
    c_1 = metal::pow(metal::max(_e111, metal::float3(0.0)), metal::float3(0.45454547));
    metal::float3 _e118 = c_1;
    return fs_mainOutput { metal::float4(_e118, 1.0) * i.opacity };
}
