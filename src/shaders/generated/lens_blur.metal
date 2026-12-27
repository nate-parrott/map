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
struct VOut {
    metal::float4 pos;
    metal::float2 uv;
    char _pad2[8];
    metal::float3 ray;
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
    bool local = {};
    bool local_1 = {};
    bool local_2 = {};
    float code = draw.misc.w;
    if (code <= 0.0) {
        return true;
    }
    float row = metal::floor(code / 16384.0);
    float col = metal::floor((code - (row * 16384.0)) / 128.0);
    metal::float2 q = (p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - metal::float2(col, row);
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

float defocus(
    metal::float3 ray,
    float depth,
    constant Frame& frame,
    constant Draw& draw
) {
    float from_eye = {};
    float near = draw.size.x;
    float _e9 = draw.size.y;
    float _e14 = draw.size.y;
    float _e18 = draw.size.y;
    from_eye = (near * _e9) / (_e14 - (depth * (_e18 - near)));
    float _e24 = from_eye;
    if (_e24 < (near * 1.0505)) {
        float _e28 = from_eye;
        from_eye = near * (1.0 + (((_e28 / near) - 1.01) * 275.0));
    }
    float _e37 = from_eye;
    float _e41 = frame.eye.z;
    float away = (depth >= 1.0) ? (-(_e41) / metal::min(ray.z, -0.05)) : _e37;
    metal::float4 _e52 = frame.eye;
    metal::float4 _e59 = draw.size;
    float along = metal::dot(_e52.xy + (ray.xy * away), _e59.zw);
    float _e66 = draw.misc.x;
    float _e70 = draw.misc.y;
    float t = metal::abs(along) * ((along > 0.0) ? _e70 : _e66);
    float _e79 = draw.misc.z;
    float _e86 = draw.origin.w;
    return (metal::sign(along) * metal::smoothstep(_e79, 1.0, t)) * _e86;
}

float bright(
    metal::float3 c
) {
    float l = metal::max(c.x, metal::max(c.y, c.z));
    return 1.0 + ((((5.0 * l) * l) * l) * l);
}

struct vs_mainInput {
};
struct vs_mainOutput {
    metal::float4 pos [[position]];
    metal::float2 uv [[user(loc0), center_perspective]];
    metal::float3 ray [[user(loc1), center_perspective]];
};
vertex vs_mainOutput vs_main(
  uint id [[vertex_id]]
, constant Frame& frame [[buffer(8)]]
, constant Draw& draw [[buffer(9)]]
) {
    VOut o = {};
    metal::float2 c_1 = metal::float2(static_cast<float>((id << 1u) & 2u), static_cast<float>(id & 2u));
    metal::float2 q_1 = (c_1 * 2.0) - metal::float2(1.0);
    o.pos = metal::float4(q_1, 0.0, 1.0);
    float _e29 = draw.misc.w;
    o.uv = metal::float2(c_1.x, metal::mix(c_1.y, 1.0 - c_1.y, _e29));
    metal::float4x4 _e34 = frame.view_proj;
    metal::float4x4 rows = metal::transpose(_e34);
    o.ray = (rows[3].xyz + ((q_1.x * rows[0].xyz) / metal::float3(metal::dot(rows[0].xyz, rows[0].xyz)))) + ((q_1.y * rows[1].xyz) / metal::float3(metal::dot(rows[1].xyz, rows[1].xyz)));
    VOut _e63 = o;
    const auto _tmp = _e63;
    return vs_mainOutput { _tmp.pos, _tmp.uv, _tmp.ray };
}


struct fs_mainInput {
    metal::float2 uv [[user(loc0), center_perspective]];
    metal::float3 ray_1 [[user(loc1), center_perspective]];
};
struct fs_mainOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment fs_mainOutput fs_main(
  fs_mainInput varyings_1 [[stage_in]]
, metal::float4 pos [[position]]
, constant Draw& draw [[buffer(9)]]
, metal::texture2d<float, metal::access::sample> src_tex [[texture(0)]]
, metal::sampler src_smp [[sampler(0)]]
) {
    const VOut i = { pos, varyings_1.uv, {}, varyings_1.ray_1 };
    metal::float3 sum = {};
    float total = {};
    float over = 0.0;
    metal::float2 turn = metal::float2(1.0, 0.0);
    int k = 1;
    metal::float4 here = src_tex.sample(src_smp, i.uv, metal::level(0.0));
    float mine = (here.w * 2.0) - 1.0;
    float widest = draw.origin.z;
    float _e17 = bright(here.xyz);
    sum = here.xyz * _e17;
    float _e21 = bright(here.xyz);
    total = _e21;
    uint2 loop_bound = uint2(4294967295u);
    bool loop_init = true;
    while(true) {
        if (metal::all(loop_bound == uint2(0u))) { break; }
        loop_bound -= uint2(loop_bound.y == 0u, 1u);
        if (!loop_init) {
            int _e105 = k;
            k = as_type<int>(as_type<uint>(_e105) + as_type<uint>(1));
        }
        loop_init = false;
        int _e31 = k;
        if (_e31 <= 56) {
        } else {
            break;
        }
        {
            float _e35 = turn.x;
            float _e39 = turn.y;
            float _e44 = turn.x;
            float _e48 = turn.y;
            turn = metal::float2((_e35 * -0.737369) - (_e39 * 0.67549), (_e44 * 0.67549) + (_e48 * -0.737369));
            int _e53 = k;
            float r = widest * metal::sqrt(static_cast<float>(_e53) / 56.0);
            metal::float2 _e62 = turn;
            metal::float4 _e66 = draw.origin;
            metal::float4 s = src_tex.sample(src_smp, i.uv + ((_e62 * r) * _e66.xy), metal::level(0.0));
            float its = (s.w * 2.0) - 1.0;
            bool nearer = its < (mine - 0.02);
            float reach = (nearer ? metal::abs(its) : metal::min(metal::abs(its), metal::abs(mine))) * widest;
            float w_1 = metal::smoothstep(r - 1.0, r + 1.0, reach);
            float _e92 = bright(s.xyz);
            float b = w_1 * _e92;
            metal::float3 _e94 = sum;
            sum = _e94 + (s.xyz * b);
            float _e98 = total;
            total = _e98 + b;
            float _e100 = over;
            over = _e100 + (nearer ? w_1 : 0.0);
        }
    }
    metal::float3 _e107 = sum;
    float _e108 = total;
    float _e111 = over;
    return fs_mainOutput { metal::float4(_e107 / metal::float3(_e108), metal::clamp((_e111 / 56.0) * 2.0, 0.0, 1.0)) };
}
