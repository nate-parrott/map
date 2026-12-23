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
        metal::float4 _e27 = grain4_(i.world + metal::float2(t * 5.0, t * 2.2), 1.0, frame, grain_tex, grain_smp);
        metal::float4 _e36 = grain4_(i.world - metal::float2(t * 3.1, t * 4.6), 4.0, frame, grain_tex, grain_smp);
        metal::float2 n = ((_e27.zw - metal::float2(0.5)) * 1.6) + ((_e36.zw - metal::float2(0.5)) * 0.7);
        metal::float4 _e52 = frame.sun_dir;
        float lit = metal::dot(n, _e52.xy);
        metal::float3 _e55 = c;
        metal::float3 _e56 = c;
        c = metal::mix(_e55, _e56 * metal::float3(0.8, 0.92, 0.98), metal::smoothstep(0.35, 0.75, _e6.x));
        metal::float3 _e67 = c;
        float _e76 = frame.env.y;
        c = _e67 + ((metal::float3(0.9, 1.0, 1.0) * lit) * metal::mix(0.14, 0.06, _e76));
        metal::float3 _e82 = c;
        float _e96 = frame.env.y;
        c = _e82 + ((metal::float3(0.12) * metal::smoothstep(0.62, 0.8, lit + (_e27.x * 0.45))) * (1.0 - (_e96 * 0.5)));
        float _e106 = frame.cloud_b.w;
        if (_e106 > 0.0) {
            float night = frame.env.y;
            float _e122 = frame.params.z;
            metal::float2 at = i.pos.xy + ((n * metal::float2(12.0, 20.0)) * _e122);
            float _e131 = frame.params.z;
            float reach = metal::mix(3.0, 9.0, night) * _e131;
            metal::float4 _e135 = frame.viewport;
            float _e140 = frame.params.z;
            metal::float2 one = metal::float2(1.0) / (_e135.xy * _e140);
            uint2 loop_bound = uint2(4294967295u);
            bool loop_init = true;
            while(true) {
                if (metal::all(loop_bound == uint2(0u))) { break; }
                loop_bound -= uint2(loop_bound.y == 0u, 1u);
                if (!loop_init) {
                    float _e176 = k;
                    k = _e176 + 1.0;
                }
                loop_init = false;
                float _e150 = k;
                if (_e150 <= 2.1) {
                } else {
                    break;
                }
                {
                    metal::float4 _e153 = m;
                    float _e156 = k;
                    float _e161 = k;
                    metal::float4 _e167 = mirror_tex.sample(mirror_smp, (at + metal::float2((_e156 * n.y) * 3.0, _e161 * reach)) * one, metal::level(0.0));
                    float _e168 = k;
                    m = _e153 + (_e167 * (0.28 - (metal::abs(_e168) * 0.04)));
                }
            }
            metal::float4 _e179 = m;
            m = _e179 / metal::float4(1.16);
            metal::float4 _e185 = frame.eye;
            metal::float3 v = metal::normalize(_e185.xyz - metal::float3(i.world, 0.0));
            float flat_on = metal::pow(1.0 - metal::clamp(metal::dot(v, metal::normalize(metal::float3(n * 0.5, 1.0))), 0.0, 1.0), 2.0);
            metal::float3 _e205 = c;
            float _e217 = m.w;
            c = _e205 + ((metal::mix(metal::float3(0.1, 0.12, 0.1), metal::float3(0.13, 0.22, 0.42), night) * flat_on) * (1.0 - _e217));
            metal::float4 _e224 = frame.sun_dir;
            float glint = metal::smoothstep(0.5, 0.95, metal::dot(n, metal::normalize(_e224.xy)) + (_e36.x * 0.45));
            metal::float3 _e235 = c;
            c = _e235 + (((metal::float3(0.3, 0.4, 0.62) * glint) * night) * 0.35);
            metal::float4 _e245 = m;
            float _e248 = m.w;
            metal::float3 seen = _e245.xyz / metal::float3(metal::max(_e248, 0.001));
            metal::float3 _e253 = c;
            float _e255 = m.w;
            c = metal::mix(_e253, seen, (_e255 * metal::mix(0.46, 0.55, night)) * (0.8 + (0.4 * _e36.y)));
            metal::float3 _e267 = c;
            float _e275 = m.w;
            c = _e267 + (((((seen * seen) * metal::float3(1.0, 0.86, 0.66)) * _e275) * night) * (0.75 + glint));
        }
    } else {
        if (i.pattern == 2u) {
            metal::float3 _e285 = c;
            c = _e285 * ((1.0 + ((_e6.x - 0.5) * 0.22)) + ((_e9.y - 0.5) * 0.14));
            metal::float3 _e300 = c;
            metal::float3 _e301 = c;
            c = metal::mix(_e300, _e301 * metal::float3(1.07, 1.03, 0.82), metal::smoothstep(0.45, 0.7, _e6.y) * 0.7);
        } else {
            if (i.pattern == 3u) {
                metal::float3 _e317 = c;
                c = _e317 * (1.0 + ((_e9.x - 0.5) * 0.1));
            } else {
                if (i.pattern >= 6u) {
                    float _e350 = draw.origin.z;
                    float across = ((i.pattern == 7u) ? (i.on_tile.y - (i.on_tile.x * 0.5)) : (i.on_tile.x + (i.on_tile.y * 0.5))) * _e350;
                    float _e355 = frame.params.x;
                    float level = (_e355 + 9.0) - 2.807355;
                    float _e363 = frame.params.x;
                    float period = 512.0 * metal::exp2(_e363 - metal::floor(level));
                    float wobble = (_e9.y - 0.5) * 0.25;
                    float ridge = metal::mix(0.5 + (0.5 * metal::cos(((across / period) + wobble) * 6.2832)), 0.5 + (0.5 * metal::cos(((across / period) + wobble) * 12.5664)), metal::smoothstep(0.2, 1.0, metal::fract(level)));
                    metal::float3 _e397 = c;
                    c = _e397 * ((0.9 + (0.17 * ridge)) + ((_e6.x - 0.5) * 0.2));
                    metal::float3 _e409 = c;
                    metal::float3 _e410 = c;
                    c = metal::mix(_e409, _e410 * metal::float3(0.93, 1.06, 0.86), metal::smoothstep(0.45, 0.7, _e6.y) * 0.7);
                } else {
                    if (i.pattern == 4u) {
                        metal::float3 _e426 = c;
                        c = _e426 * ((1.0 + ((_e9.y - 0.5) * 0.16)) + ((_e6.x - 0.5) * 0.1));
                    } else {
                        metal::float3 _e441 = c;
                        c = _e441 * ((1.0 + ((_e6.x - 0.5) * 0.07)) + ((_e9.y - 0.5) * 0.06));
                    }
                }
            }
        }
    }
    float _e459 = frame.sky.w;
    if (_e459 > 0.0) {
        metal::float3 _e462 = c;
        metal::float3 _e463 = c;
        float _e478 = frame.sky.w;
        c = metal::mix(_e462, metal::float3(metal::dot(_e463, metal::float3(0.3, 0.59, 0.11))) * metal::float3(0.94, 0.95, 1.0), _e478 * 0.55);
    }
    metal::float3 _e482 = c;
    return fs_mainOutput { metal::float4(_e482, 1.0) };
}
