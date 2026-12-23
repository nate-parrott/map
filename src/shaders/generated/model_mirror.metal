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
    metal::float3 color;
    metal::float2 uv;
    metal::float2 wall;
    float opacity;
    char _pad5[12];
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
    bool local_3 = {};
    bool local_4 = {};
    bool local_5 = {};
    float code = draw.misc.w;
    if (code <= 0.0) {
        return true;
    }
    float row = metal::floor(code / 16384.0);
    float col = metal::floor((code - (row * 16384.0)) / 128.0);
    metal::float2 q = (p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - metal::float2(col, row);
    if (q.x >= 0.0) {
        local_3 = q.y >= 0.0;
    } else {
        local_3 = false;
    }
    bool _e35 = local_3;
    if (_e35) {
        local_4 = q.x < 1.0;
    } else {
        local_4 = false;
    }
    bool _e42 = local_4;
    if (_e42) {
        local_5 = q.y < 1.0;
    } else {
        local_5 = false;
    }
    bool _e49 = local_5;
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

metal::float3 model_whole(
    VIn v_1,
    constant Frame& frame,
    constant Draw& draw
) {
    bool local_6 = {};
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
        local_6 = metal::floor(v_1.iextra.y) == 6.0;
    } else {
        local_6 = true;
    }
    bool _e42 = local_6;
    float fit = _e42 ? metal::mix(metal::fract(v_1.iextra.y), 1.0, metal::smoothstep(late ? 17.0 : 14.0, late ? 18.0 : 15.6, _e29)) : 1.0;
    float _e53 = draw.size.z;
    float _e60 = draw.size.y;
    float _e65 = draw.size.w;
    metal::float3 dims = ((((fit * BUILDING_BASE) * metal::pow(safe / metal::float3(10.0), metal::float3(_e53))) * _e60) * metal::float3(0.5, 0.5, _e65)) * metal::step(metal::float3(0.002), v_1.idims.xyz);
    float _e85 = draw.size.x;
    metal::float3 detail = ((static_cast<metal::float3>(v_1.offset.xyz) / metal::float3(256.0)) * _e85) * v_1.idims.w;
    float _e92 = grow_factor(v_1.ipos.w, frame, draw);
    float _e109 = frame.rise.x;
    p_2 = (((v_1.anchor.xyz * dims) + detail) + metal::float3(0.0, dims.y, 0.0)) * metal::float3(metal::float2(metal::mix(_e92, 0.76 + (0.24 * _e92), _e109)), _e92);
    float kind = metal::floor(v_1.iextra.y);
    float t_1 = frame.env.x;
    float ph = metal::fract(v_1.iextra.y) * 6.2832;
    if (kind == 2.0) {
        float r = metal::sin((t_1 * 1.3) + ph) * 0.09;
        float q_1 = metal::sin((t_1 * 0.9) + (ph * 1.7)) * 0.05;
        float _e144 = p_2.x;
        float _e146 = p_2.y;
        float _e148 = p_2.z;
        float _e152 = p_2.z;
        float _e154 = p_2.y;
        float _e158 = p_2.x;
        p_2 = metal::float3(_e144, _e146 - (_e148 * r), ((_e152 + (_e154 * r)) + (_e158 * q_1)) + ((metal::sin((t_1 * 1.1) + ph) * 0.35) * v_1.idims.w));
    } else {
        if (kind == 3.0) {
            float _e175 = p_2.z;
            float _e177 = p_2.y;
            p_2.z = _e175 + (metal::abs(_e177) * ((metal::sin((t_1 * 9.0) + ph) * 0.55) + 0.15));
        } else {
            if (kind == 4.0) {
                float k = 1.0 + (0.05 * metal::sin(t_1 * 3.0));
                metal::float3 _e198 = p_2;
                float _e202 = p_2.z;
                p_2 = metal::float3(_e198.xy * k, _e202);
            }
        }
    }
    float _e205 = p_2.z;
    p_2.z = _e205 + v_1.iextra.x;
    float c_2 = metal::cos(v_1.ipos.z);
    float s = metal::sin(v_1.ipos.z);
    metal::float2 _e217 = tile_to_world(v_1.ipos.xy, draw);
    float _e219 = p_2.x;
    float _e222 = p_2.y;
    float _e226 = p_2.x;
    float _e229 = p_2.y;
    xy = _e217 + metal::float2((_e219 * c_2) - (_e222 * s), (_e226 * s) + (_e229 * c_2));
    if (kind == 1.0) {
        metal::float2 _e237 = xy;
        float _e250 = p_2.z;
        float _e257 = frame.sky.z;
        xy = _e237 + (((metal::float2(metal::sin((t_1 * 1.4) + ph), metal::cos((t_1 * 1.1) + (ph * 1.3))) * _e250) * 0.035) * _e257);
    }
    metal::float2 _e260 = xy;
    float _e262 = p_2.z;
    return metal::float3(_e260, _e262);
}

float cut_height(
    VIn v_2,
    constant Frame& frame
) {
    bool local_7 = {};
    float _e4 = frame.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_7 = v_2.idims.z <= 0.0;
    } else {
        local_7 = true;
    }
    bool _e15 = local_7;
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
    float c_3 = metal::cos(v_4.ipos.z);
    float s_1 = metal::sin(v_4.ipos.z);
    return metal::float3((v_4.normal.x * c_3) - (v_4.normal.y * s_1), (v_4.normal.x * s_1) + (v_4.normal.y * c_3), v_4.normal.z);
}

bool is_leafy(
    VIn v_5
) {
    bool local_8 = {};
    bool local_9 = {};
    bool local_10 = {};
    bool local_11 = {};
    bool local_12 = {};
    metal::float3 c_4 = v_5.color.xyz;
    if (!((metal::floor(v_5.iextra.y) == 1.0))) {
        if (v_5.idims.z <= 0.0) {
            local_9 = v_5.anchor.w < 0.004;
        } else {
            local_9 = false;
        }
        bool _e22 = local_9;
        if (_e22) {
            local_10 = v_5.color.w < 0.5;
        } else {
            local_10 = false;
        }
        bool _e30 = local_10;
        if (_e30) {
            local_11 = c_4.y > (c_4.x * 1.12);
        } else {
            local_11 = false;
        }
        bool _e39 = local_11;
        if (_e39) {
            local_12 = c_4.y > (c_4.z * 1.35);
        } else {
            local_12 = false;
        }
        bool _e48 = local_12;
        local_8 = _e48;
    } else {
        local_8 = true;
    }
    bool _e50 = local_8;
    return _e50;
}

metal::float3 model_color(
    VIn v_6
) {
    metal::float3 c_5 = v_6.color.xyz * metal::mix(metal::float3(1.0), v_6.itint.xyz, v_6.color.w);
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
    metal::float3 c = {};
    metal::float2 uv = {};
    bool local = {};
    bool local_1 = {};
    bool local_2 = {};
    metal::float3 _e2 = model_world(v, frame, draw);
    metal::float4x4 _e6 = frame.view_proj;
    float _e13 = frame.env.y;
    o.pos = _e6 * metal::float4(_e2.xy, -(_e2.z) * metal::mix(1.35, 2.0, _e13), 1.0);
    if (v.iparams.x >= 254u) {
        o.pos = metal::float4(2.0, 2.0, 2.0, 1.0);
    }
    metal::float3 _e31 = model_normal(v);
    uint material = naga_f2u32((v.anchor.w * 127.0) + 0.5);
    float night = frame.env.y;
    metal::float4 _e45 = frame.sun_dir;
    float wrap = metal::clamp((metal::dot(_e31, _e45.xyz) + 0.3) / 1.3, 0.0, 1.0);
    metal::float4 _e57 = frame.bounce_color;
    metal::float4 _e61 = frame.sky_color;
    metal::float3 sky = metal::mix(_e57.xyz, _e61.xyz, (_e31.z * 0.5) + 0.5);
    metal::float3 _e69 = model_color(v);
    metal::float4 _e72 = frame.sun_color;
    c = _e69 * (((_e72.xyz * wrap) * wrap) + (sky * v.normal.w));
    bool _e82 = is_leafy(v);
    if (!(_e82)) {
        metal::float3 _e84 = c;
        metal::float4 _e87 = frame.street;
        c = _e84 + (((((_e69 * _e87.xyz) * night) * 0.35) * metal::exp(-(metal::max(_e2.z, 0.0)) / 30.0)) * (1.0 - (0.7 * metal::abs(_e31.z))));
    }
    if (material == 7u) {
        metal::float3 _e111 = c;
        c = _e111 + (_e69 * ((night * 1.5) + 0.12));
    }
    metal::float3 _e119 = c;
    o.color = _e119;
    uv = static_cast<metal::float2>(v.uv) / metal::float2(256.0);
    if (!((material == 1u))) {
        local = material == 5u;
    } else {
        local = true;
    }
    bool _e134 = local;
    if (_e134) {
        metal::float2 _e135 = uv;
        uv = _e135 * metal::float2(static_cast<float>(v.iparams.x), static_cast<float>(v.iparams.z));
    }
    if (!((material == 2u))) {
        local_1 = material == 6u;
    } else {
        local_1 = true;
    }
    bool _e152 = local_1;
    if (_e152) {
        metal::float2 _e153 = uv;
        uv = _e153 * metal::float2(static_cast<float>(v.iparams.y), static_cast<float>(v.iparams.z));
    }
    metal::float2 _e163 = uv;
    o.uv = _e163;
    if (material >= 1u) {
        local_2 = material <= 6u;
    } else {
        local_2 = false;
    }
    bool _e172 = local_2;
    o.wall = metal::float2(_e172 ? 1.0 : 0.0, static_cast<float>(v.iparams.w));
    float _e183 = grow_factor(v.ipos.w, frame, draw);
    float _e190 = frame.rise.x;
    o.opacity = metal::mix(1.0, metal::smoothstep(0.0, 0.85, _e183), _e190);
    VOut _e193 = o;
    const auto _tmp = _e193;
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
