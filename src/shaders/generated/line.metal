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
    float cross;
    float cap;
    float along;
    char _pad4[4];
    metal::float2 normal;
    float half_width;
    uint cls;
    float fade;
    char _pad8[4];
    metal::float2 world;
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
    bool local_6 = {};
    bool local_7 = {};
    bool local_8 = {};
    float code = draw.misc.w;
    if (code <= 0.0) {
        return true;
    }
    float row = metal::floor(code / 16384.0);
    float col = metal::floor((code - (row * 16384.0)) / 128.0);
    metal::float2 q = (p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - metal::float2(col, row);
    if (q.x >= 0.0) {
        local_6 = q.y >= 0.0;
    } else {
        local_6 = false;
    }
    bool _e35 = local_6;
    if (_e35) {
        local_7 = q.x < 1.0;
    } else {
        local_7 = false;
    }
    bool _e42 = local_7;
    if (_e42) {
        local_8 = q.y < 1.0;
    } else {
        local_8 = false;
    }
    bool _e49 = local_8;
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

float stripe(
    float x,
    float half_size
) {
    return metal::clamp((half_size + 0.5) - metal::abs(x), 0.0, 1.0);
}
uint naga_f2u32(float value) {
    return static_cast<uint>(metal::clamp(value, 0.0, 4294967000.0));
}


struct vs_mainInput {
    metal::int2 pos [[attribute(0)]];
    metal::float4 ext [[attribute(1)]];
    metal::uint4 cls [[attribute(2)]];
    metal::uint2 dist [[attribute(3)]];
};
struct vs_mainOutput {
    metal::float4 pos [[position]];
    float cross [[user(loc0), center_perspective]];
    float cap [[user(loc1), center_perspective]];
    float along [[user(loc2), center_perspective]];
    metal::float2 normal [[user(loc3), center_perspective]];
    float half_width [[user(loc4), center_perspective]];
    uint cls [[user(loc5), flat]];
    float fade [[user(loc6), flat]];
    metal::float2 world [[user(loc7), center_perspective]];
};
vertex vs_mainOutput vs_main(
  vs_mainInput varyings [[stage_in]]
, constant Frame& frame [[buffer(8)]]
, constant Draw& draw [[buffer(9)]]
) {
    const auto pos = varyings.pos;
    const auto ext = varyings.ext;
    const auto cls = varyings.cls;
    const auto dist = varyings.dist;
    VOut o = {};
    metal::float2 w = {};
    float width = {};
    float slot = {};
    float hw = {};
    bool local = {};
    metal::float2 _e9 = tile_to_world(static_cast<metal::float2>(pos) / metal::float2(8192.0), draw);
    w = _e9;
    float casing = draw.misc.z;
    float street = frame.params.w;
    float _e24 = frame.line_casing.inner[cls.x].w;
    uint profile = naga_f2u32(_e24);
    float _e31 = frame.line_color.inner[cls.x].w;
    width = _e31;
    if (dist.y > 0u) {
        float from_zoom = static_cast<float>(dist.y) / 1024.0;
        float _e40 = width;
        float _e46 = frame.params.x;
        width = _e40 * metal::smoothstep(from_zoom, from_zoom + 0.7, _e46);
    }
    slot = (static_cast<float>(cls.y) - 128.0) * 0.5;
    o.fade = 1.0;
    if (profile == 7u) {
        float _e67 = frame.line_color.inner[cls.y - 128u].w;
        width = _e67 * 0.86;
        slot = 0.0;
        float _e75 = frame.params.x;
        o.fade = metal::smoothstep(16.3, 16.9, _e75) * (1.0 - casing);
    }
    float paved = metal::step(3.5, static_cast<float>(profile)) * street;
    float _e86 = width;
    float thin = metal::max(_e86, 1.0);
    float _e90 = o.fade;
    float _e91 = width;
    o.fade = _e90 * metal::clamp(_e91, 0.0, 1.0);
    float _e96 = width;
    float _e102 = width;
    float _e107 = width;
    float rim = metal::mix(metal::clamp(_e96 * 0.13, 0.5, 2.6) * metal::smoothstep(1.2, 2.6, _e102), _e107 * ((profile == 6u) ? 0.05 : 0.23), paved);
    hw = (thin * 0.5) + (casing * rim);
    float _e120 = width;
    if (!((_e120 < 0.12))) {
        float _e127 = o.fade;
        local = _e127 < 0.01;
    } else {
        local = true;
    }
    bool _e131 = local;
    if (_e131) {
        hw = 0.0;
    }
    float _e133 = hw;
    float pad = (_e133 > 0.0) ? 0.75 : 0.0;
    metal::float2 sn = ((static_cast<metal::float2>(cls.zw) / metal::float2(127.5)) - metal::float2(1.0)) * metal::float2(1.0, -1.0);
    metal::float2 _e151 = w;
    float _e152 = slot;
    float _e154 = width;
    w = _e151 + (((sn * _e152) * _e154) * 1.02);
    metal::float2 n = metal::float2(ext.x, -(ext.y)) * 2.0;
    metal::float2 _e165 = w;
    float _e166 = hw;
    w = _e165 + (n * (_e166 + pad));
    metal::float4x4 _e173 = frame.view_proj;
    metal::float2 _e174 = w;
    o.pos = _e173 * metal::float4(_e174, 0.0, 1.0);
    float _e179 = hw;
    float _e181 = hw;
    float over = (_e179 + pad) / metal::max(_e181, 0.01);
    o.cross = ext.z * over;
    o.cap = ext.w * over;
    float _e199 = draw.origin.z;
    o.along = (static_cast<float>(dist.x) / 8192.0) * _e199;
    o.normal = n * ext.z;
    float _e205 = hw;
    o.half_width = _e205;
    o.cls = cls.x;
    metal::float2 _e209 = w;
    o.world = _e209;
    VOut _e210 = o;
    const auto _tmp = _e210;
    return vs_mainOutput { _tmp.pos, _tmp.cross, _tmp.cap, _tmp.along, _tmp.normal, _tmp.half_width, _tmp.cls, _tmp.fade, _tmp.world };
}


struct fs_mainInput {
    float cross [[user(loc0), center_perspective]];
    float cap [[user(loc1), center_perspective]];
    float along [[user(loc2), center_perspective]];
    metal::float2 normal [[user(loc3), center_perspective]];
    float half_width [[user(loc4), center_perspective]];
    uint cls_1 [[user(loc5), flat]];
    float fade [[user(loc6), flat]];
    metal::float2 world [[user(loc7), center_perspective]];
};
struct fs_mainOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment fs_mainOutput fs_main(
  fs_mainInput varyings_1 [[stage_in]]
, metal::float4 pos_1 [[position]]
, constant Frame& frame [[buffer(8)]]
, constant Draw& draw [[buffer(9)]]
) {
    const VOut i = { pos_1, varyings_1.cross, varyings_1.cap, varyings_1.along, {}, varyings_1.normal, varyings_1.half_width, varyings_1.cls_1, varyings_1.fade, {}, varyings_1.world };
    float alpha = {};
    metal::float3 c = {};
    bool local_1 = {};
    bool local_2 = {};
    bool local_3 = {};
    bool local_4 = {};
    bool local_5 = {};
    bool _e2 = world_in_part(i.world, draw);
    if (!(_e2)) {
        metal::discard_fragment();
    }
    float d = metal::length(metal::float2(i.cross, i.cap));
    float _e8 = metal::fwidth(d);
    float aa = metal::max(_e8, 0.0001);
    alpha = metal::clamp(((1.0 - d) / aa) + 0.5, 0.0, 1.0) * i.fade;
    float casing_1 = draw.misc.z;
    float street_1 = frame.params.w;
    metal::float4 _e34 = frame.line_color.inner[i.cls];
    metal::float3 col_1 = _e34.xyz;
    metal::float4 cas = frame.line_casing.inner[i.cls];
    uint profile_1 = naga_f2u32(cas.w);
    c = col_1;
    if (casing_1 > 0.5) {
        c = cas.xyz;
        if (profile_1 == 1u) {
            float _e49 = alpha;
            alpha = _e49 * (0.55 * metal::smoothstep(1.0, 0.75, d));
        }
        if (profile_1 == 3u) {
            alpha = 0.0;
        }
        if (profile_1 >= 4u) {
            local_1 = street_1 > 0.0;
        } else {
            local_1 = false;
        }
        bool _e66 = local_1;
        if (_e66) {
            float flag = metal::max(i.half_width * 0.3, 3.0);
            float _e79 = stripe((metal::fract(i.along / flag) - 0.5) * flag, 0.1);
            metal::float3 _e80 = c;
            float _e93 = stripe((d - 1.0) * i.half_width, 1.0);
            c = _e80 * (1.0 - (street_1 * (((_e79 * 0.07) * metal::smoothstep(8.0, 14.0, i.half_width)) + (0.16 * _e93))));
        }
    } else {
        if (!((profile_1 == 0u))) {
            local_2 = profile_1 == 4u;
        } else {
            local_2 = true;
        }
        bool _e109 = local_2;
        if (!(_e109)) {
            local_3 = profile_1 == 5u;
        } else {
            local_3 = true;
        }
        bool _e116 = local_3;
        if (!(_e116)) {
            local_4 = profile_1 == 6u;
        } else {
            local_4 = true;
        }
        bool _e123 = local_4;
        if (_e123) {
            metal::float4 _e131 = frame.sun_dir;
            float lit = metal::dot(metal::normalize(i.normal + metal::float2(0.00001)), metal::normalize(_e131.xy)) * i.cross;
            metal::float3 _e137 = c;
            c = _e137 * (1.0 + (((lit * 0.1) * metal::smoothstep(0.55, 1.0, metal::abs(i.cross))) * (1.0 - street_1)));
            if (profile_1 >= 4u) {
                local_5 = street_1 > 0.0;
            } else {
                local_5 = false;
            }
            bool _e159 = local_5;
            if (_e159) {
                float x_1 = i.cross * i.half_width;
                float s = metal::clamp(i.half_width / 16.0, 0.55, 2.4);
                float paint = (street_1 * metal::smoothstep(5.0, 8.0, i.half_width)) * (1.0 - metal::smoothstep(0.4, 0.9, metal::abs(i.cap)));
                metal::float3 _e182 = c;
                c = _e182 * (1.0 - ((0.1 * street_1) * metal::smoothstep(0.72, 1.0, metal::abs(i.cross))));
                metal::float3 _e194 = c;
                float _e205 = stripe(metal::abs(x_1) - i.half_width, (0.5 * s) + 0.4);
                c = metal::mix(_e194, cas.xyz * 0.8, ((street_1 * _e205) * 0.85) * metal::step(i.cap, 0.02));
                float run = i.along / (34.0 * s);
                float side = (metal::fract(run * 0.5) < 0.5) ? 1.0 : -1.0;
                metal::float2 from_lamp = metal::float2(((metal::fract(run) - 0.5) * 34.0) * s, x_1 - ((side * i.half_width) * 0.8));
                metal::float3 _e238 = c;
                metal::float4 _e241 = frame.street;
                float _e246 = frame.street.w;
                float _e251 = frame.env.y;
                c = _e238 + (((((_e241.xyz * _e246) * _e251) * street_1) * metal::exp(-(metal::dot(from_lamp, from_lamp)) / ((90.0 * s) * s))) * metal::step(i.cap, 0.02));
                float _e279 = stripe(((metal::fract(i.along / (22.0 * s)) - 0.5) * 22.0) * s, 5.0 * s);
                if (profile_1 == 5u) {
                    metal::float3 _e282 = c;
                    float _e290 = frame.env.y;
                    float _e301 = stripe(metal::abs(x_1) - (1.5 * s), 0.45 * s);
                    c = metal::mix(_e282, metal::float3(0.93, 0.73, 0.25) * metal::mix(1.0, 0.5, _e290), (paint * _e301) * 0.9);
                }
                if (profile_1 == 6u) {
                    metal::float3 _e308 = c;
                    float _e316 = frame.env.y;
                    float _e329 = stripe(metal::abs(x_1) - (i.half_width * 0.34), 0.5 * s);
                    c = metal::mix(_e308, metal::float3(0.95, 0.94, 0.9) * metal::mix(1.0, 0.5, _e316), ((paint * _e279) * _e329) * 0.8);
                }
            }
        } else {
            if (profile_1 == 1u) {
                float nz = metal::sqrt(metal::max(0.0, 1.0 - (d * d)));
                metal::float3 n_1 = metal::float3(metal::normalize(i.normal + metal::float2(0.00001)) * i.cross, nz);
                metal::float4 _e358 = frame.sun_dir;
                float l = metal::dot(metal::normalize(n_1 + metal::float3(0.0, 0.0, 0.25)), _e358.xyz);
                metal::float3 _e361 = c;
                c = (_e361 * (0.62 + (0.48 * metal::max(l, 0.0)))) + (metal::float3(0.22) * metal::pow(metal::max(l, 0.0), 14.0));
                metal::float3 _e377 = c;
                float _e381 = frame.signs.y;
                float _e385 = frame.env.y;
                c = _e377 * (1.0 + (_e381 * _e385));
            } else {
                if (profile_1 == 2u) {
                    float near = metal::smoothstep(1.35, 2.3, i.half_width);
                    if (near > 0.0) {
                        float period = i.half_width * 1.5;
                        float s_1 = metal::abs(metal::fract(i.along / period) - 0.5) * period;
                        float tie = metal::smoothstep(0.35, -0.35, s_1 - (period * 0.2));
                        float rail = metal::smoothstep(0.12, 0.06, metal::abs(metal::abs(i.cross) - 0.5));
                        metal::float3 track = metal::mix(metal::mix(metal::float3(0.8, 0.72, 0.63), metal::float3(0.5, 0.38, 0.3), tie), metal::float3(0.45, 0.43, 0.45), rail);
                        metal::float3 _e436 = c;
                        c = metal::mix(_e436, track, near);
                    }
                } else {
                    if (profile_1 == 7u) {
                        float n_2 = metal::max(2.0, metal::rint(i.half_width / 3.4));
                        float bar = metal::abs(metal::fract(((i.cross * n_2) * 0.5) + (0.25 * n_2)) - 0.5);
                        float _e457 = alpha;
                        alpha = _e457 * (metal::smoothstep(0.3, 0.22, bar) * 0.85);
                    } else {
                        float _e469 = frame.env.x;
                        float s_2 = metal::abs(metal::fract((i.along - (_e469 * 3.0)) / 11.0) - 0.5) * 11.0;
                        float _e479 = alpha;
                        alpha = _e479 * (metal::smoothstep(0.5, -0.5, s_2 - 2.6) * 0.5);
                    }
                }
            }
        }
    }
    float _e491 = frame.sky.w;
    if (_e491 > 0.0) {
        metal::float3 _e494 = c;
        metal::float3 g = metal::float3(metal::dot(_e494, metal::float3(0.3, 0.59, 0.11)));
        metal::float3 _e501 = c;
        float _e513 = frame.sky.w;
        c = metal::mix(_e501, (profile_1 == 1u) ? ((g * 0.45) + metal::float3(0.42)) : g, _e513 * ((profile_1 == 1u) ? 0.85 : 0.55));
    }
    metal::float3 _e521 = c;
    float _e522 = alpha;
    float _e524 = alpha;
    return fs_mainOutput { metal::float4(_e521 * _e522, _e524) };
}
