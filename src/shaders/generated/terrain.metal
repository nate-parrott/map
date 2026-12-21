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
    metal::float3 uv;
    metal::float2 slope;
    char _pad3[8];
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

float height_at(
    metal::float2 p_2,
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
    metal::float2 uv = metal::float2(_e11, _e15) + ((p_2 * _e20) * metal::float2(1.0, -1.3333334));
    metal::float4 _e30 = elevation_tex.sample(elevation_sampler, uv, metal::level(0.0));
    metal::float2 rg = _e30.xy;
    float metres = metal::dot(rg, metal::float2(16320.0, 63.75));
    float _e39 = frame.bounce_color.w;
    float _e44 = frame.grain_b.w;
    float dz = (metres - _e39) * _e44;
    float _e49 = frame.viewport.y;
    float cap = _e49 * 0.145;
    return cap * metal::tanh(dz / cap);
}

struct vs_mainInput {
    metal::float2 grid [[attribute(0)]];
};
struct vs_mainOutput {
    metal::float4 pos [[position]];
    metal::float3 uv [[user(loc0), center_perspective]];
    metal::float2 slope [[user(loc1), center_perspective]];
};
vertex vs_mainOutput vs_main(
  vs_mainInput varyings [[stage_in]]
, constant Frame& frame [[buffer(8)]]
, constant Draw& draw [[buffer(9)]]
, metal::texture2d<float, metal::access::sample> elevation_tex [[texture(3)]]
, metal::sampler elevation_sampler [[sampler(3)]]
) {
    const auto grid = varyings.grid;
    VOut o = {};
    metal::float4x4 _e3 = frame.view_proj;
    metal::float4x4 rows = metal::transpose(_e3);
    metal::float3 right = rows[0].xyz;
    metal::float3 up = rows[1].xyz;
    float _e14 = frame.viewport.w;
    metal::float3 ray = rows[3].xyz + (_e14 * (((grid.x * right) / metal::float3(metal::dot(right, right))) + ((grid.y * up) / metal::float3(metal::dot(up, up)))));
    float _e31 = frame.eye.z;
    float w_1 = -(_e31) / ray.z;
    metal::float4 _e37 = frame.eye;
    metal::float2 p_3 = _e37.xy + (ray.xy * w_1);
    metal::float4x4 _e46 = frame.view_proj;
    float _e47 = height_at(p_3, frame, elevation_tex, elevation_sampler);
    o.pos = _e46 * metal::float4(p_3, _e47, 1.0);
    float _e56 = height_at(p_3 + metal::float2(6.0, 0.0), frame, elevation_tex, elevation_sampler);
    float _e60 = height_at(p_3 - metal::float2(6.0, 0.0), frame, elevation_tex, elevation_sampler);
    float _e65 = height_at(p_3 + metal::float2(0.0, 6.0), frame, elevation_tex, elevation_sampler);
    float _e69 = height_at(p_3 - metal::float2(0.0, 6.0), frame, elevation_tex, elevation_sampler);
    o.slope = metal::float2(_e56 - _e60, _e65 - _e69) / metal::float2(2.0 * 6.0);
    metal::float3 on = metal::float3(p_3, 1.0);
    metal::float4 _e80 = draw.origin;
    metal::float4 _e85 = draw.size;
    metal::float4 _e90 = draw.misc;
    metal::float3 sheet = metal::float3(metal::dot(_e80.xyz, on), metal::dot(_e85.xyz, on), metal::dot(_e90.xyz, on));
    o.uv = metal::float3((sheet.xy + metal::float2(sheet.z)) * 0.5, sheet.z);
    VOut _e103 = o;
    const auto _tmp = _e103;
    return vs_mainOutput { _tmp.pos, _tmp.uv, _tmp.slope };
}


struct fs_mainInput {
    metal::float3 uv [[user(loc0), center_perspective]];
    metal::float2 slope [[user(loc1), center_perspective]];
};
struct fs_mainOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment fs_mainOutput fs_main(
  fs_mainInput varyings_1 [[stage_in]]
, metal::float4 pos [[position]]
, constant Frame& frame [[buffer(8)]]
, metal::texture2d<float, metal::access::sample> map_tex [[texture(0)]]
, metal::sampler map_sampler [[sampler(0)]]
) {
    const VOut i = { pos, varyings_1.uv, varyings_1.slope };
    metal::float4 base = map_tex.sample(map_sampler, i.uv.xy / metal::float2(i.uv.z));
    metal::float3 normal = metal::normalize(metal::float3(-(i.slope), 1.0));
    metal::float4 _e17 = frame.sun_dir;
    float _e23 = frame.sun_dir.z;
    float key = metal::dot(normal, _e17.xyz) - _e23;
    return fs_mainOutput { metal::float4(base.xyz * (1.0 + metal::clamp(key * 0.32, -0.23, 0.1)), 1.0) };
}
