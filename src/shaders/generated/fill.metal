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
struct VOut {
    metal::float4 pos;
    metal::float3 color;
    metal::float2 world;
    uint pattern;
    char _pad4[4];
    metal::float2 on_tile;
    char _pad5[8];
};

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

metal::float4 grain4_(
    metal::float2 xy,
    float k_1,
    constant Frame& frame,
    metal::texture2d<float, metal::access::sample> grain_tex,
    metal::sampler grain_smp
) {
    float _e5 = frame.fall.w;
    if (_e5 < 0.5) {
        return metal::float4(0.5);
    }
    float _e15 = frame.grain_a.z;
    metal::float4 _e19 = frame.grain_a;
    metal::float4 a = grain_tex.sample(grain_smp, ((xy * _e15) + _e19.xy) * k_1);
    float _e29 = frame.grain_b.z;
    metal::float4 _e33 = frame.grain_b;
    metal::float4 b = grain_tex.sample(grain_smp, ((xy * _e29) + _e33.xy) * k_1);
    float _e41 = frame.grain_a.w;
    return metal::mix(a, b, _e41);
}

metal::float4 swell(
    metal::float2 xy_1,
    float k_2,
    metal::float2 drift,
    constant Frame& frame,
    metal::texture2d<float, metal::access::sample> grain_tex,
    metal::sampler grain_smp
) {
    float _e6 = frame.fall.w;
    if (_e6 < 0.5) {
        return metal::float4(0.5);
    }
    float _e16 = frame.grain_a.z;
    metal::float4 _e20 = frame.grain_a;
    metal::float4 a_1 = grain_tex.sample(grain_smp, (((xy_1 * _e16) + _e20.xy) * k_2) + drift);
    float _e31 = frame.grain_b.z;
    metal::float4 _e35 = frame.grain_b;
    metal::float4 b_1 = grain_tex.sample(grain_smp, (((xy_1 * _e31) + _e35.xy) * k_2) + drift);
    float f = frame.grain_a.w;
    return metal::float4(0.5) + ((metal::mix(a_1, b_1, f) - metal::float4(0.5)) / metal::float4(metal::sqrt((f * f) + ((1.0 - f) * (1.0 - f)))));
}
uint naga_f2u32(float value) {
    return static_cast<uint>(metal::clamp(value, 0.0, 4294967000.0));
}


struct vs_mainInput {
    metal::int2 pos [[attribute(0)]];
    metal::uint4 kind [[attribute(1)]];
};
struct vs_mainOutput {
    metal::float4 pos [[position]];
    metal::float3 color [[user(loc0), center_perspective]];
    metal::float2 world [[user(loc1), center_perspective]];
    uint pattern [[user(loc2), flat]];
    metal::float2 on_tile [[user(loc3), center_perspective]];
};
vertex vs_mainOutput vs_main(
  vs_mainInput varyings [[stage_in]]
, constant Frame& frame [[buffer(8)]]
, constant Draw& draw [[buffer(9)]]
) {
    const auto pos = varyings.pos;
    const auto kind = varyings.kind;
    VOut o = {};
    metal::float2 _e7 = tile_to_world(static_cast<metal::float2>(pos) / metal::float2(8192.0), draw);
    metal::float4x4 _e11 = frame.view_proj;
    o.pos = _e11 * metal::float4(_e7, 0.0, 1.0);
    metal::float4 _e21 = frame.fill_color.inner[kind.x];
    o.color = _e21.xyz;
    float _e29 = frame.fill_style.inner[kind.x].x;
    o.pattern = naga_f2u32(_e29);
    o.world = _e7;
    o.on_tile = static_cast<metal::float2>(pos) / metal::float2(8192.0);
    VOut _e37 = o;
    const auto _tmp = _e37;
    return vs_mainOutput { _tmp.pos, _tmp.color, _tmp.world, _tmp.pattern, _tmp.on_tile };
}


struct fs_mainInput {
    metal::float3 color [[user(loc0), center_perspective]];
    metal::float2 world [[user(loc1), center_perspective]];
    uint pattern [[user(loc2), flat]];
    metal::float2 on_tile [[user(loc3), center_perspective]];
};
struct fs_mainOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment fs_mainOutput fs_main(
  fs_mainInput varyings_1 [[stage_in]]
, metal::float4 pos_1 [[position]]
, constant Frame& frame [[buffer(8)]]
, constant Draw& draw [[buffer(9)]]
, metal::texture2d<float, metal::access::sample> grain_tex [[texture(2)]]
, metal::sampler grain_smp [[sampler(2)]]
, metal::texture2d<float, metal::access::sample> mirror_tex [[texture(4)]]
, metal::sampler mirror_smp [[sampler(4)]]
) {
    const VOut i = { pos_1, varyings_1.color, varyings_1.world, varyings_1.pattern, {}, varyings_1.on_tile };
    metal::float3 c = {};
    metal::float4 m = metal::float4(0.0);
    float k = -2.0;
    bool _e2 = world_in_part(i.world, draw);
    if (!(_e2)) {
        metal::discard_fragment();
    }
    metal::float4 _e6 = grain4_(i.world, 1.0, frame, grain_tex, grain_smp);
    metal::float4 _e9 = grain4_(i.world, 4.0, frame, grain_tex, grain_smp);
    c = i.color;
    if (i.pattern == 1u) {
        float t = frame.env.x;
        metal::float4 _e26 = swell(i.world, 1.0, metal::fract(t * metal::float2(0.02, 0.0086)), frame, grain_tex, grain_smp);
        metal::float4 _e35 = swell(i.world, 4.0, -(metal::fract(t * metal::float2(0.048, 0.072))), frame, grain_tex, grain_smp);
        metal::float2 n = ((_e26.zw - metal::float2(0.5)) * 1.6) + ((_e35.zw - metal::float2(0.5)) * 0.7);
        metal::float4 _e51 = frame.sun_dir;
        float lit = metal::dot(n, _e51.xy);
        metal::float3 _e54 = c;
        metal::float3 _e55 = c;
        c = metal::mix(_e54, _e55 * metal::float3(0.8, 0.92, 0.98), metal::smoothstep(0.35, 0.75, _e6.x));
        metal::float3 _e66 = c;
        float _e75 = frame.env.y;
        c = _e66 + ((metal::float3(0.9, 1.0, 1.0) * lit) * metal::mix(0.14, 0.06, _e75));
        metal::float3 _e81 = c;
        float _e95 = frame.env.y;
        c = _e81 + ((metal::float3(0.12) * metal::smoothstep(0.62, 0.8, lit + (_e26.x * 0.45))) * (1.0 - (_e95 * 0.5)));
        float _e105 = frame.cloud_b.w;
        if (_e105 > 0.0) {
            float night = frame.env.y;
            float _e121 = frame.params.z;
            metal::float2 at = i.pos.xy + ((n * metal::float2(12.0, 20.0)) * _e121);
            float _e130 = frame.params.z;
            float reach = metal::mix(3.0, 9.0, night) * _e130;
            metal::float4 _e134 = frame.viewport;
            float _e139 = frame.params.z;
            metal::float2 one = metal::float2(1.0) / (_e134.xy * _e139);
            uint2 loop_bound = uint2(4294967295u);
            bool loop_init = true;
            while(true) {
                if (metal::all(loop_bound == uint2(0u))) { break; }
                loop_bound -= uint2(loop_bound.y == 0u, 1u);
                if (!loop_init) {
                    float _e175 = k;
                    k = _e175 + 1.0;
                }
                loop_init = false;
                float _e149 = k;
                if (_e149 <= 2.1) {
                } else {
                    break;
                }
                {
                    metal::float4 _e152 = m;
                    float _e155 = k;
                    float _e160 = k;
                    metal::float4 _e166 = mirror_tex.sample(mirror_smp, (at + metal::float2((_e155 * n.y) * 3.0, _e160 * reach)) * one, metal::level(0.0));
                    float _e167 = k;
                    m = _e152 + (_e166 * (0.28 - (metal::abs(_e167) * 0.04)));
                }
            }
            metal::float4 _e178 = m;
            m = _e178 / metal::float4(1.16);
            metal::float4 _e184 = frame.eye;
            metal::float3 v = metal::normalize(_e184.xyz - metal::float3(i.world, 0.0));
            float flat_on = metal::pow(1.0 - metal::clamp(metal::dot(v, metal::normalize(metal::float3(n * 0.5, 1.0))), 0.0, 1.0), 2.0);
            metal::float3 _e204 = c;
            float _e216 = m.w;
            c = _e204 + ((metal::mix(metal::float3(0.1, 0.12, 0.1), metal::float3(0.13, 0.22, 0.42), night) * flat_on) * (1.0 - _e216));
            metal::float4 _e223 = frame.sun_dir;
            float glint = metal::smoothstep(0.5, 0.95, metal::dot(n, metal::normalize(_e223.xy)) + (_e35.x * 0.45));
            metal::float3 _e234 = c;
            c = _e234 + (((metal::float3(0.3, 0.4, 0.62) * glint) * night) * 0.35);
            metal::float4 _e244 = m;
            float _e247 = m.w;
            metal::float3 seen = _e244.xyz / metal::float3(metal::max(_e247, 0.001));
            metal::float3 _e252 = c;
            float _e254 = m.w;
            c = metal::mix(_e252, seen, (_e254 * metal::mix(0.46, 0.55, night)) * (0.8 + (0.4 * _e35.y)));
            metal::float3 _e266 = c;
            float _e274 = m.w;
            c = _e266 + (((((seen * seen) * metal::float3(1.0, 0.86, 0.66)) * _e274) * night) * (0.75 + glint));
        }
    } else {
        if (i.pattern == 2u) {
            metal::float3 _e284 = c;
            c = _e284 * ((1.0 + ((_e6.x - 0.5) * 0.22)) + ((_e9.y - 0.5) * 0.14));
            metal::float3 _e299 = c;
            metal::float3 _e300 = c;
            c = metal::mix(_e299, _e300 * metal::float3(1.07, 1.03, 0.82), metal::smoothstep(0.45, 0.7, _e6.y) * 0.7);
        } else {
            if (i.pattern == 3u) {
                metal::float3 _e316 = c;
                c = _e316 * (1.0 + ((_e9.x - 0.5) * 0.1));
            } else {
                if (i.pattern >= 6u) {
                    float _e349 = draw.origin.z;
                    float across = ((i.pattern == 7u) ? (i.on_tile.y - (i.on_tile.x * 0.5)) : (i.on_tile.x + (i.on_tile.y * 0.5))) * _e349;
                    float _e354 = frame.params.x;
                    float level = (_e354 + 9.0) - 2.807355;
                    float _e362 = frame.params.x;
                    float period = 512.0 * metal::exp2(_e362 - metal::floor(level));
                    float wobble = (_e9.y - 0.5) * 0.25;
                    float ridge = metal::mix(0.5 + (0.5 * metal::cos(((across / period) + wobble) * 6.2832)), 0.5 + (0.5 * metal::cos(((across / period) + wobble) * 12.5664)), metal::smoothstep(0.2, 1.0, metal::fract(level)));
                    metal::float3 _e396 = c;
                    c = _e396 * ((0.9 + (0.17 * ridge)) + ((_e6.x - 0.5) * 0.2));
                    metal::float3 _e408 = c;
                    metal::float3 _e409 = c;
                    c = metal::mix(_e408, _e409 * metal::float3(0.93, 1.06, 0.86), metal::smoothstep(0.45, 0.7, _e6.y) * 0.7);
                } else {
                    if (i.pattern == 4u) {
                        metal::float3 _e425 = c;
                        c = _e425 * ((1.0 + ((_e9.y - 0.5) * 0.16)) + ((_e6.x - 0.5) * 0.1));
                    } else {
                        metal::float3 _e440 = c;
                        c = _e440 * ((1.0 + ((_e6.x - 0.5) * 0.07)) + ((_e9.y - 0.5) * 0.06));
                    }
                }
            }
        }
    }
    float _e458 = frame.sky.w;
    if (_e458 > 0.0) {
        metal::float3 _e461 = c;
        metal::float3 _e462 = c;
        float _e477 = frame.sky.w;
        c = metal::mix(_e461, metal::float3(metal::dot(_e462, metal::float3(0.3, 0.59, 0.11))) * metal::float3(0.94, 0.95, 1.0), _e477 * 0.55);
    }
    metal::float3 _e481 = c;
    return fs_mainOutput { metal::float4(_e481, 1.0) };
}
