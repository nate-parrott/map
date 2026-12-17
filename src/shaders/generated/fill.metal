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
struct VOut {
    metal::float4 pos;
    metal::float3 color;
    metal::float2 world;
    uint pattern;
    char _pad4[4];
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

metal::float4 grain4_(
    metal::float2 xy,
    float k,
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
    metal::float4 a = grain_tex.sample(grain_smp, ((xy * _e15) + _e19.xy) * k);
    float _e29 = frame.grain_b.z;
    metal::float4 _e33 = frame.grain_b;
    metal::float4 b = grain_tex.sample(grain_smp, ((xy * _e29) + _e33.xy) * k);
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
    VOut _e32 = o;
    const auto _tmp = _e32;
    return vs_mainOutput { _tmp.pos, _tmp.color, _tmp.world, _tmp.pattern };
}


struct fs_mainInput {
    metal::float3 color [[user(loc0), center_perspective]];
    metal::float2 world [[user(loc1), center_perspective]];
    uint pattern [[user(loc2), flat]];
};
struct fs_mainOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment fs_mainOutput fs_main(
  fs_mainInput varyings_1 [[stage_in]]
, metal::float4 pos_1 [[position]]
, constant Frame& frame [[buffer(8)]]
, metal::texture2d<float, metal::access::sample> grain_tex [[texture(2)]]
, metal::sampler grain_smp [[sampler(2)]]
) {
    const VOut i = { pos_1, varyings_1.color, varyings_1.world, varyings_1.pattern };
    metal::float3 c = {};
    metal::float4 _e3 = grain4_(i.world, 1.0, frame, grain_tex, grain_smp);
    metal::float4 _e6 = grain4_(i.world, 4.0, frame, grain_tex, grain_smp);
    c = i.color;
    if (i.pattern == 1u) {
        float t = frame.env.x;
        metal::float4 _e24 = grain4_(i.world + metal::float2(t * 5.0, t * 2.2), 1.0, frame, grain_tex, grain_smp);
        metal::float4 _e33 = grain4_(i.world - metal::float2(t * 3.1, t * 4.6), 4.0, frame, grain_tex, grain_smp);
        metal::float2 n = ((_e24.zw - metal::float2(0.5)) * 1.6) + ((_e33.zw - metal::float2(0.5)) * 0.7);
        metal::float4 _e49 = frame.sun_dir;
        float lit = metal::dot(n, _e49.xy);
        metal::float3 _e52 = c;
        metal::float3 _e53 = c;
        c = metal::mix(_e52, _e53 * metal::float3(0.8, 0.92, 0.98), metal::smoothstep(0.35, 0.75, _e3.x));
        metal::float3 _e64 = c;
        float _e73 = frame.env.y;
        c = _e64 + ((metal::float3(0.9, 1.0, 1.0) * lit) * metal::mix(0.14, 0.06, _e73));
        metal::float3 _e79 = c;
        float _e93 = frame.env.y;
        c = _e79 + ((metal::float3(0.12) * metal::smoothstep(0.62, 0.8, lit + (_e24.x * 0.45))) * (1.0 - (_e93 * 0.5)));
    } else {
        if (i.pattern == 2u) {
            metal::float3 _e103 = c;
            c = _e103 * ((1.0 + ((_e3.x - 0.5) * 0.22)) + ((_e6.y - 0.5) * 0.14));
            metal::float3 _e118 = c;
            metal::float3 _e119 = c;
            c = metal::mix(_e118, _e119 * metal::float3(1.07, 1.03, 0.82), metal::smoothstep(0.45, 0.7, _e3.y) * 0.7);
        } else {
            if (i.pattern == 3u) {
                metal::float3 _e135 = c;
                c = _e135 * (1.0 + ((_e6.x - 0.5) * 0.1));
            } else {
                if (i.pattern == 4u) {
                    metal::float3 _e147 = c;
                    c = _e147 * ((1.0 + ((_e6.y - 0.5) * 0.16)) + ((_e3.x - 0.5) * 0.1));
                } else {
                    metal::float3 _e162 = c;
                    c = _e162 * ((1.0 + ((_e3.x - 0.5) * 0.07)) + ((_e6.y - 0.5) * 0.06));
                }
            }
        }
    }
    float _e180 = frame.sky.w;
    if (_e180 > 0.0) {
        metal::float3 _e183 = c;
        metal::float3 _e184 = c;
        float _e199 = frame.sky.w;
        c = metal::mix(_e183, metal::float3(metal::dot(_e184, metal::float3(0.3, 0.59, 0.11))) * metal::float3(0.94, 0.95, 1.0), _e199 * 0.55);
    }
    metal::float3 _e203 = c;
    return fs_mainOutput { metal::float4(_e203, 1.0) };
}
