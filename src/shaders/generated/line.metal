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
    float cross;
    float cap;
    metal::float2 on_tile;
    metal::float2 normal;
    float half_width;
    uint cls;
    float fade;
    char _pad8[4];
    metal::float2 world;
};
struct Beat {
    float mark;
    float half_;
    float grow;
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
    bool local_7 = {};
    bool local_8 = {};
    bool local_9 = {};
    float code = draw.misc.w;
    if (code <= 0.0) {
        return true;
    }
    float row = metal::floor(code / 16384.0);
    float col = metal::floor((code - (row * 16384.0)) / 128.0);
    metal::float2 q = (p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - metal::float2(col, row);
    if (q.x >= 0.0) {
        local_7 = q.y >= 0.0;
    } else {
        local_7 = false;
    }
    bool _e35 = local_7;
    if (_e35) {
        local_8 = q.x < 1.0;
    } else {
        local_8 = false;
    }
    bool _e42 = local_8;
    if (_e42) {
        local_9 = q.y < 1.0;
    } else {
        local_9 = false;
    }
    bool _e49 = local_9;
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

Beat beat(
    VOut i_1,
    float want,
    float drift,
    bool aside,
    constant Frame& frame,
    constant Draw& draw
) {
    Beat b = {};
    metal::float2 n = metal::abs(metal::normalize(i_1.normal + metal::float2(0.00001)));
    float _e21 = draw.origin.z;
    float px = ((n.y >= n.x) ? i_1.on_tile.x : i_1.on_tile.y) * _e21;
    float _e26 = frame.params.x;
    float level = (_e26 + 9.0) - metal::log2(want);
    float k = metal::floor(level);
    float _e35 = frame.params.x;
    float period = 512.0 * metal::exp2(_e35 - k);
    float third = aside ? (((metal::fract(k * 0.5) > 0.25) ? 2.0 : 1.0) / 3.0) : 0.0;
    float u = metal::fract(((px - drift) / period) - third);
    float stretch = period / metal::max(n.x, n.y);
    b.mark = (0.5 - metal::abs(u - 0.5)) * stretch;
    b.half_ = metal::abs(u - 0.5) * stretch;
    b.grow = metal::smoothstep(0.1, 1.0, level - k);
    Beat _e78 = b;
    return _e78;
}

float dashes(
    Beat b_1,
    float half_size
) {
    return metal::max(metal::clamp((half_size + 0.5) - b_1.mark, 0.0, 1.0), metal::clamp(((half_size + 0.5) * b_1.grow) - b_1.half_, 0.0, 1.0));
}

float stripe(
    float x,
    float half_size_1
) {
    return metal::clamp((half_size_1 + 0.5) - metal::abs(x), 0.0, 1.0);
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
    metal::float2 on_tile [[user(loc2), center_perspective]];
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
    metal::float2 n_1 = metal::float2(ext.x, -(ext.y)) * 2.0;
    metal::float2 _e165 = w;
    float _e166 = hw;
    w = _e165 + (n_1 * (_e166 + pad));
    metal::float4x4 _e173 = frame.view_proj;
    metal::float2 _e174 = w;
    o.pos = _e173 * metal::float4(_e174, 0.0, 1.0);
    float _e179 = hw;
    float _e181 = hw;
    float over = (_e179 + pad) / metal::max(_e181, 0.01);
    o.cross = ext.z * over;
    o.cap = ext.w * over;
    o.on_tile = static_cast<metal::float2>(pos) / metal::float2(8192.0);
    o.normal = n_1 * ext.z;
    float _e200 = hw;
    o.half_width = _e200;
    o.cls = cls.x;
    metal::float2 _e204 = w;
    o.world = _e204;
    VOut _e205 = o;
    const auto _tmp = _e205;
    return vs_mainOutput { _tmp.pos, _tmp.cross, _tmp.cap, _tmp.on_tile, _tmp.normal, _tmp.half_width, _tmp.cls, _tmp.fade, _tmp.world };
}


struct fs_mainInput {
    float cross [[user(loc0), center_perspective]];
    float cap [[user(loc1), center_perspective]];
    metal::float2 on_tile [[user(loc2), center_perspective]];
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
    const VOut i = { pos_1, varyings_1.cross, varyings_1.cap, varyings_1.on_tile, varyings_1.normal, varyings_1.half_width, varyings_1.cls_1, varyings_1.fade, {}, varyings_1.world };
    bool local_1 = {};
    float alpha = {};
    metal::float3 c = {};
    bool local_2 = {};
    bool local_3 = {};
    bool local_4 = {};
    bool local_5 = {};
    bool local_6 = {};
    float _e2 = ground_share(i.world, frame);
    if (!((_e2 <= 0.0))) {
        bool _e9 = world_in_part(i.world, draw);
        local_1 = !(_e9);
    } else {
        local_1 = true;
    }
    bool _e12 = local_1;
    if (_e12) {
        metal::discard_fragment();
    }
    float d_1 = metal::length(metal::float2(i.cross, i.cap));
    float _e17 = metal::fwidth(d_1);
    float aa = metal::max(_e17, 0.0001);
    alpha = metal::clamp(((1.0 - d_1) / aa) + 0.5, 0.0, 1.0) * i.fade;
    float casing_1 = draw.misc.z;
    float street_1 = frame.params.w;
    metal::float4 _e43 = frame.line_color.inner[i.cls];
    metal::float3 col_1 = _e43.xyz;
    metal::float4 cas = frame.line_casing.inner[i.cls];
    uint profile_1 = naga_f2u32(cas.w);
    c = col_1;
    if (casing_1 > 0.5) {
        c = cas.xyz;
        if (profile_1 == 1u) {
            float _e58 = alpha;
            alpha = _e58 * (0.55 * metal::smoothstep(1.0, 0.75, d_1));
        }
        if (profile_1 == 3u) {
            alpha = 0.0;
        }
        if (profile_1 >= 4u) {
            local_2 = street_1 > 0.0;
        } else {
            local_2 = false;
        }
        bool _e75 = local_2;
        if (_e75) {
            float _e79 = frame.params.x;
            Beat _e89 = beat(i, 4.0 * metal::exp2(0.5 * (_e79 - 17.0)), 0.0, false, frame, draw);
            float _e92 = stripe(_e89.mark, 0.1);
            float _e95 = stripe(_e89.half_, 0.1);
            float joint = metal::max(_e92, _e95 * _e89.grow);
            metal::float3 _e99 = c;
            float _e112 = stripe((d_1 - 1.0) * i.half_width, 1.0);
            c = _e99 * (1.0 - (street_1 * (((joint * 0.07) * metal::smoothstep(8.0, 14.0, i.half_width)) + (0.16 * _e112))));
        }
    } else {
        if (!((profile_1 == 0u))) {
            local_3 = profile_1 == 4u;
        } else {
            local_3 = true;
        }
        bool _e128 = local_3;
        if (!(_e128)) {
            local_4 = profile_1 == 5u;
        } else {
            local_4 = true;
        }
        bool _e135 = local_4;
        if (!(_e135)) {
            local_5 = profile_1 == 6u;
        } else {
            local_5 = true;
        }
        bool _e142 = local_5;
        if (_e142) {
            metal::float4 _e150 = frame.sun_dir;
            float lit = metal::dot(metal::normalize(i.normal + metal::float2(0.00001)), metal::normalize(_e150.xy)) * i.cross;
            metal::float3 _e156 = c;
            c = _e156 * (1.0 + (((lit * 0.1) * metal::smoothstep(0.55, 1.0, metal::abs(i.cross))) * (1.0 - street_1)));
            if (profile_1 >= 4u) {
                local_6 = street_1 > 0.0;
            } else {
                local_6 = false;
            }
            bool _e178 = local_6;
            if (_e178) {
                float x_1 = i.cross * i.half_width;
                float s = metal::clamp(i.half_width / 16.0, 0.55, 2.4);
                float paint = (street_1 * metal::smoothstep(5.0, 8.0, i.half_width)) * (1.0 - metal::smoothstep(0.4, 0.9, metal::abs(i.cap)));
                metal::float3 _e201 = c;
                c = _e201 * (1.0 - ((0.1 * street_1) * metal::smoothstep(0.72, 1.0, metal::abs(i.cross))));
                metal::float3 _e213 = c;
                float _e224 = stripe(metal::abs(x_1) - i.half_width, (0.5 * s) + 0.4);
                c = metal::mix(_e213, cas.xyz * 0.8, ((street_1 * _e224) * 0.85) * metal::step(i.cap, 0.02));
                float _e236 = frame.env.y;
                if (_e236 > 0.0) {
                    float _e242 = frame.params.x;
                    Beat _e253 = beat(i, 36.0 * metal::exp2(0.5 * (_e242 - 16.0)), 0.0, x_1 > 0.0, frame, draw);
                    float off = metal::abs(x_1) - (i.half_width * 0.8);
                    float wide = (90.0 * s) * s;
                    float pool = metal::exp((-(_e253.mark) * _e253.mark) / wide) + (_e253.grow * metal::exp((-(_e253.half_) * _e253.half_) / wide));
                    metal::float3 _e277 = c;
                    metal::float4 _e280 = frame.street;
                    float _e285 = frame.street.w;
                    float _e290 = frame.env.y;
                    c = _e277 + ((((((_e280.xyz * _e285) * _e290) * street_1) * pool) * metal::exp((-(off) * off) / wide)) * metal::step(i.cap, 0.02));
                }
                float _e307 = frame.params.x;
                Beat _e317 = beat(i, 16.0 * metal::exp2(0.5 * (_e307 - 16.0)), 0.0, false, frame, draw);
                float _e320 = dashes(_e317, 5.0 * s);
                if (profile_1 == 5u) {
                    metal::float3 _e323 = c;
                    float _e331 = frame.env.y;
                    float _e342 = stripe(metal::abs(x_1) - (1.5 * s), 0.45 * s);
                    c = metal::mix(_e323, metal::float3(0.93, 0.73, 0.25) * metal::mix(1.0, 0.5, _e331), (paint * _e342) * 0.9);
                }
                if (profile_1 == 6u) {
                    metal::float3 _e349 = c;
                    float _e357 = frame.env.y;
                    float _e370 = stripe(metal::abs(x_1) - (i.half_width * 0.34), 0.5 * s);
                    c = metal::mix(_e349, metal::float3(0.95, 0.94, 0.9) * metal::mix(1.0, 0.5, _e357), ((paint * _e320) * _e370) * 0.8);
                }
            }
        } else {
            if (profile_1 == 1u) {
                float nz = metal::sqrt(metal::max(0.0, 1.0 - (d_1 * d_1)));
                metal::float3 n_2 = metal::float3(metal::normalize(i.normal + metal::float2(0.00001)) * i.cross, nz);
                metal::float4 _e399 = frame.sun_dir;
                float l = metal::dot(metal::normalize(n_2 + metal::float3(0.0, 0.0, 0.25)), _e399.xyz);
                metal::float3 _e402 = c;
                c = (_e402 * (0.62 + (0.48 * metal::max(l, 0.0)))) + (metal::float3(0.22) * metal::pow(metal::max(l, 0.0), 14.0));
                metal::float3 _e418 = c;
                float _e422 = frame.signs.y;
                float _e426 = frame.env.y;
                c = _e418 * (1.0 + (_e422 * _e426));
            } else {
                if (profile_1 == 2u) {
                    float near = metal::smoothstep(1.35, 2.3, i.half_width);
                    if (near > 0.0) {
                        Beat _e444 = beat(i, i.half_width * 1.2, 0.0, false, frame, draw);
                        float _e448 = dashes(_e444, i.half_width * 0.3);
                        float rail = metal::smoothstep(0.12, 0.06, metal::abs(metal::abs(i.cross) - 0.5));
                        metal::float3 track = metal::mix(metal::mix(metal::float3(0.8, 0.72, 0.63), metal::float3(0.5, 0.38, 0.3), _e448), metal::float3(0.45, 0.43, 0.45), rail);
                        metal::float3 _e471 = c;
                        c = metal::mix(_e471, track, near);
                    }
                } else {
                    if (profile_1 == 7u) {
                        float n_3 = metal::max(2.0, metal::rint(i.half_width / 3.4));
                        float bar = metal::abs(metal::fract(((i.cross * n_3) * 0.5) + (0.25 * n_3)) - 0.5);
                        float _e492 = alpha;
                        alpha = _e492 * (metal::smoothstep(0.3, 0.22, bar) * 0.85);
                    } else {
                        float _e499 = alpha;
                        float _e504 = frame.env.x;
                        float _e510 = frame.params.x;
                        Beat _e516 = beat(i, 9.0, (_e504 * 2.0) * metal::exp2(_e510 - 14.0), false, frame, draw);
                        float _e518 = dashes(_e516, 2.6);
                        alpha = _e499 * (_e518 * 0.5);
                    }
                }
            }
        }
    }
    float _e525 = frame.sky.w;
    if (_e525 > 0.0) {
        metal::float3 _e528 = c;
        metal::float3 g = metal::float3(metal::dot(_e528, metal::float3(0.3, 0.59, 0.11)));
        metal::float3 _e535 = c;
        float _e547 = frame.sky.w;
        c = metal::mix(_e535, (profile_1 == 1u) ? ((g * 0.45) + metal::float3(0.42)) : g, _e547 * ((profile_1 == 1u) ? 0.85 : 0.55));
    }
    metal::float3 _e555 = c;
    float _e556 = alpha;
    float _e558 = alpha;
    return fs_mainOutput { metal::float4(_e555 * _e556, _e558) * _e2 };
}
