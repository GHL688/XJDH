<script setup lang="ts">
// 游戏攻略：由旧站 pages/tools/游戏攻略.html 机械迁移（模板/样式原样，逻辑脚本挂载时按序执行）
import { onMounted, ref } from 'vue'
import { useHead } from '@unhead/vue'
useHead({ title: "游戏攻略 - 星聚导航", meta: [{ name: 'description', content: "游戏攻略：热门游戏攻略、技巧与玩法指南汇总。" }, { property: 'og:title', content: "游戏攻略 - 星聚导航" }, { property: 'og:description', content: "游戏攻略：热门游戏攻略、技巧与玩法指南汇总。" }, { property: 'og:type', content: 'website' }, { property: 'og:url', content: "https://xjdh688.ccwu.cc/pages/tools/游戏攻略" }, { property: 'og:image', content: 'https://xjdh688.ccwu.cc/assets/logo-512.png' }], link: [{ rel: 'canonical', href: "https://xjdh688.ccwu.cc/pages/tools/游戏攻略" }], script: [{ type: 'application/ld+json', innerHTML: "{\"@context\": \"https://schema.org\", \"@type\": \"WebApplication\", \"name\": \"游戏攻略\", \"url\": \"https://xjdh688.ccwu.cc/pages/tools/游戏攻略\", \"description\": \"游戏攻略：热门游戏攻略、技巧与玩法指南汇总。\", \"applicationCategory\": \"UtilitiesApplication\", \"operatingSystem\": \"Web\", \"offers\": {\"@type\": \"Offer\", \"price\": \"0\", \"priceCurrency\": \"CNY\"}}" }] })
const bodyHtml = ref('<div style="padding:40px 16px;text-align:center;color:#888;font-size:13px">游戏攻略加载中…</div>')

onMounted(async () => {
  const data = await import('./游戏攻略-data')
  bodyHtml.value = data.bodyHtml
  const scripts = data.scripts
  await new Promise(r => setTimeout(r, 0))
  // Vue 挂载时 DOMContentLoaded 可能已触发，旧脚本挂的初始化回调会永远等不到，补发一次
  const origAdd = document.addEventListener.bind(document)
  if (document.readyState !== 'loading') {
    document.addEventListener = ((type: string, fn: unknown, opts?: unknown) => {
      if (type === 'DOMContentLoaded' && typeof fn === 'function') { queueMicrotask(() => (fn as (e: Event) => void)(new Event('DOMContentLoaded'))); return }
      return (origAdd as (t: string, f: unknown, o?: unknown) => void)(type, fn, opts)
    }) as typeof document.addEventListener
  }
  for (const s of scripts) {
    await new Promise<void>((res) => {
      const el = document.createElement('script')
      if (s.src) { el.src = s.src; el.onload = () => res(); el.onerror = () => res() }
      else { el.src = URL.createObjectURL(new Blob([s.code || ''], { type: 'text/javascript' })); el.onload = () => res(); el.onerror = () => res() }
      document.body.appendChild(el)
    })
  }
  document.addEventListener = origAdd
  // CSP 拦 inline onclick/onerror 属性：图片放大与坏图隐藏改委托
  document.addEventListener('click', (e: any) => {
    const img = e.target?.closest?.('img[onclick]')
    if (!img) return
    const m = (img.getAttribute('onclick') || '').match(/openImgModal\(['"]([^'"]+)['"]\)/)
    if (m && (window as any).openImgModal) { e.stopPropagation(); (window as any).openImgModal(m[1]) }
  })
  document.addEventListener('error', (e: any) => {
    const img = e.target
    if (img?.tagName === 'IMG' && img.hasAttribute('onerror')) img.style.display = 'none'
  }, true)
})
</script>
<template>
<div class="tool-page" v-html="bodyHtml"></div>
</template>
<style scoped>

        @layer utilities {
            .card-shadow { box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08); }
            html.dark .tool-page :deep(.card-shadow){ box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3); }
            .search-focus { box-shadow: 0 0 0 3px rgba(66, 99, 235, 0.1); }
            html.dark .tool-page :deep(.search-focus){ box-shadow: 0 0 0 3px rgba(66, 99, 235, 0.2); }
            .circle-btn { width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; transition: all 0.2s ease; }
            .tab-active { color: #4263EB; border-bottom: 2px solid #4263EB; }
            .scrollbar-hide::-webkit-scrollbar { display: none; }
            .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
            .toast-wrap {
                display: flex; align-items: center; gap: 8px;
                padding: 10px 16px; border-radius: 8px;
                font-size: 13px; font-weight: 500;
                backdrop-filter: blur(8px);
                box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
                transform: translateY(-8px); opacity: 0;
                transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
                pointer-events: none;
            }
            .toast-wrap.show { transform: translateY(0); opacity: 1; }
            .toast-info { background: rgba(66, 99, 235, 0.92); color: #fff; }
            .toast-success { background: rgba(16, 185, 129, 0.92); color: #fff; }
            .toast-warning { background: rgba(245, 158, 11, 0.92); color: #fff; }
            .toast-error { background: rgba(239, 68, 68, 0.92); color: #fff; }
            .collapse-content { max-height: 0; overflow: hidden; transition: max-height 0.3s ease; }
            .collapse-content.open { max-height: 6000px; }
            .rotate-icon { transition: transform 0.25s ease; }
            .rotate-icon.open { transform: rotate(180deg); }

            .loadout-plan-card { background-color:#ffffff;border-width:1px;border-color:#E5E7EB;border-radius:0.75rem;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.08);.dark &{background-color:#1f2937} .dark &{border-color:#3D3D3D} }
            .loadout-plan-header { padding-left:1rem;padding-right:1rem;padding-top:0.75rem;padding-bottom:0.75rem;background-color:rgb(245 247 250/0.6);border-bottom-width:1px;border-color:#E5E7EB;.dark &{background-color:rgb(45 45 45/0.6)} .dark &{border-color:#3D3D3D} }
            .loadout-plan-title { font-weight:700;font-size:1rem;line-height:1.5rem; }
            .loadout-strategy-card { border-top-width:1px;border-color:#E5E7EB;.dark &{border-color:#3D3D3D} }
            .loadout-strategy-header { padding-left:1rem;padding-right:1rem;padding-top:0.75rem;padding-bottom:0.75rem;cursor:pointer;transition-property:color,background-color,border-color;transition-duration:150ms;transition-timing-function:cubic-bezier(.4,0,.2,1); }
            .loadout-strategy-header:hover { background-color:rgb(245 247 250/0.4);.dark &{background-color:rgb(45 45 45/0.4)} }
            .loadout-strategy-name { font-weight:700;color:#4263EB;font-size:0.875rem;line-height:1.25rem; }
            .loadout-strategy-tag { margin-left:0.5rem;font-size:0.75rem;line-height:1rem;color:#6B7280;background-color:#F5F7FA;padding-left:0.5rem;padding-right:0.5rem;padding-top:0.125rem;padding-bottom:0.125rem;border-radius:9999px;.dark &{color:#A0A0A0} .dark &{background-color:#2D2D2D} }
            .loadout-meta-row { display:flex;flex-wrap:wrap;gap:0.5rem;margin-top:0.5rem; }
            .loadout-meta-item { font-size:0.75rem;line-height:1rem;padding-left:0.625rem;padding-right:0.625rem;padding-top:0.25rem;padding-bottom:0.25rem;border-radius:0.375rem;background-color:#F5F7FA;.dark &{background-color:#2D2D2D} }
            .loadout-meta-item.highlight { background-color:rgb(66 99 235/0.1);color:#4263EB;font-weight:600;.dark &{background-color:rgb(66 99 235/0.2)} }
            .loadout-equip-grid { display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0.75rem;padding-left:1rem;padding-right:1rem;padding-top:1rem;padding-bottom:1rem;@media(min-width:640px){&{grid-template-columns:repeat(3,minmax(0,1fr))}} @media(min-width:768px){&{grid-template-columns:repeat(4,minmax(0,1fr))}} }
            .loadout-equip-card { background-color:rgb(245 247 250/0.5);border-width:1px;border-color:#E5E7EB;border-radius:0.75rem;padding:0.75rem;display:flex;flex-direction:column;gap:0.5rem;transition-property:all;transition-duration:150ms;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:200ms;.dark &{background-color:rgb(45 45 45/0.5)} .dark &{border-color:#3D3D3D} }
            .loadout-equip-card:hover { transform: translateY(-2px); border-color:#4263EB; box-shadow:0 6px 16px rgba(66,99,235,0.14); }
            .loadout-equip-media { width:100%;aspect-ratio:4/3;background-color:#ffffff;border-radius:0.5rem;overflow:hidden;display:flex;align-items:center;justify-content:center;.dark &{background-color:#1f2937} }
            .loadout-equip-media img { max-width:100%;max-height:100%;object-fit:contain;cursor:zoom-in; }
            .loadout-equip-name { font-weight:700;font-size:0.875rem;line-height:1.25rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
            .loadout-equip-price { font-size:0.75rem;line-height:1rem;color:#6B7280;.dark &{color:#A0A0A0} }
            .loadout-equip-value { font-size:0.75rem;line-height:1rem;color:#4263EB;font-weight:600; }
            .loadout-equip-cost.positive { color:#16a34a;font-size:0.75rem;line-height:1rem;font-weight:700;.dark &{color:#4ade80} }
            .loadout-equip-cost.negative { color:#ef4444;font-size:0.75rem;line-height:1rem;font-weight:700;.dark &{color:#f87171} }
            .loadout-toolbar { background-color:#ffffff;border-width:1px;border-color:#E5E7EB;border-radius:0.75rem;padding:1rem;box-shadow:0 2px 8px rgba(0,0,0,.08);margin-bottom:1.5rem;.dark &{background-color:#1f2937} .dark &{border-color:#3D3D3D} }
            .btn-primary-solid { background-color:#4263EB;color:#ffffff;padding-left:0.75rem;padding-right:0.75rem;padding-top:0.5rem;padding-bottom:0.5rem;border-radius:0.5rem;font-size:0.875rem;line-height:1.25rem;font-weight:600;transition-property:all;transition-duration:150ms;transition-timing-function:cubic-bezier(.4,0,.2,1);&:hover{background-color:rgb(66 99 235/0.9)} &:hover{--tw-ty:-0.125rem;transform:translate(var(--tw-tx,0),var(--tw-ty,0)) rotate(var(--tw-r,0)) scale(var(--tw-sx,1),var(--tw-sy,1))} }
            .btn-secondary-solid { background-color:#F5F7FA;padding-left:0.625rem;padding-right:0.625rem;padding-top:0.375rem;padding-bottom:0.375rem;border-radius:0.5rem;font-size:0.75rem;line-height:1rem;font-weight:600;transition-property:all;transition-duration:150ms;transition-timing-function:cubic-bezier(.4,0,.2,1);.dark &{background-color:#2D2D2D} &:hover{background-color:#E5E7EB} &:hover{background-color:#3D3D3D} &:hover{--tw-ty:-0.125rem;transform:translate(var(--tw-tx,0),var(--tw-ty,0)) rotate(var(--tw-r,0)) scale(var(--tw-sx,1),var(--tw-sy,1))} }
            .btn-icon-refresh { width:2rem;height:2rem;border-radius:0.5rem;background-color:#F5F7FA;display:flex;align-items:center;justify-content:center;color:#6B7280;transition-property:all;transition-duration:150ms;transition-timing-function:cubic-bezier(.4,0,.2,1);flex-shrink:0;.dark &{background-color:#2D2D2D} .dark &{color:#A0A0A0} &:hover{background-color:#4263EB} &:hover{color:#ffffff} }

            .collection-toolbar { background-color:#ffffff;border-width:1px;border-color:#E5E7EB;border-radius:0.75rem;padding:1rem;box-shadow:0 2px 8px rgba(0,0,0,.08);margin-bottom:1.25rem;.dark &{background-color:#1f2937} .dark &{border-color:#3D3D3D} }
            .collection-category-scroll { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px; margin-bottom: 12px; scrollbar-width: none; }
            .collection-category-scroll::-webkit-scrollbar { display: none; }
            .category-chip { flex-shrink: 0; padding: 6px 14px; border-radius: 999px; font-size: 12px; font-weight: 600; background: #F3F4F6; color: #374151; border: 1px solid transparent; transition: all 0.2s ease; cursor: pointer; }
            html.dark .tool-page :deep(.category-chip){ background: #374151; color: #E5E7EB; }
            .category-chip.active { background: #4263EB; color: #fff; border-color: #4263EB; }
            .category-chip:hover { transform: translateY(-1px); }
            .category-chip-sm { flex-shrink: 0; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; background: #F3F4F6; color: #374151; border: 1px solid transparent; transition: all 0.2s ease; cursor: pointer; }
            html.dark .tool-page :deep(.category-chip-sm){ background: #374151; color: #E5E7EB; }
            .category-chip-sm.active { background: #4263EB; color: #fff; border-color: #4263EB; }
            .category-chip-sm:hover { transform: translateY(-1px); }
            .collection-search-row { display: flex; gap: 8px; }
            .collection-search-input { flex: 1; padding: 10px 14px; border: 1px solid #E5E7EB; border-radius: 12px; background: #F9FAFB; font-size: 13px; outline: none; transition: all 0.2s ease; }
            html.dark .tool-page :deep(.collection-search-input){ background: #2a2d3e; border-color: #3d3d3d; color: #f5f7fa; }
            .collection-search-input:focus { border-color: #4263EB; background: #fff; box-shadow: 0 0 0 3px rgba(66, 99, 235, 0.12); }
            html.dark .tool-page :deep(.collection-search-input:focus){ background: #1f2937; }
            .collection-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
            @media (min-width: 640px) { .collection-grid { grid-template-columns: repeat(3, 1fr); gap: 14px; } }
            @media (min-width: 1024px) { .collection-grid { grid-template-columns: repeat(4, 1fr); gap: 16px; } }
            @media (min-width: 1280px) { .collection-grid { grid-template-columns: repeat(5, 1fr); } }
            .collection-card { background: #ffffff; border: 1px solid #E5E7EB; border-radius: 16px; overflow: hidden; transition: all 0.25s ease; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04); display: flex; flex-direction: column; cursor: pointer; }
            html.dark .tool-page :deep(.collection-card){ background: #1f2937; border-color: #3d3d3d; box-shadow: 0 2px 12px rgba(0, 0, 0, 0.25); }
            .collection-card:hover { transform: translateY(-4px); border-color: #4263EB; box-shadow: 0 12px 24px rgba(66, 99, 235, 0.16); }
            .collection-card .card-media { width: 100%; aspect-ratio: 1 / 1; background: linear-gradient(180deg, #f7f9fc 0%, #eef2ff 100%); display: flex; align-items: center; justify-content: center; overflow: hidden; position: relative; }
            html.dark .tool-page :deep(.collection-card .card-media){ background: linear-gradient(180deg, #2a2d3e 0%, #1f2233 100%); }
            .collection-card .card-media img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.3s ease; }
            .collection-card:hover .card-media img { transform: scale(1.05); }
            .collection-card .card-category { position: absolute; top: 10px; right: 10px; font-size: 11px; color: #fff; background: rgba(66, 99, 235, 0.85); padding: 4px 10px; border-radius: 999px; font-weight: 700; z-index: 2; backdrop-filter: blur(6px); }
            .collection-card .card-name { position: absolute; left: 0; right: 0; bottom: 0; margin: 0; padding: 10px 12px; text-align: center; font-size: 14px; font-weight: 800; color: #fff; background: linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.55) 100%); z-index: 2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
            .collection-card .card-hot { position: absolute; top: 10px; left: 10px; font-size: 11px; color: #fff; background: rgba(249, 115, 22, 0.9); padding: 4px 10px; border-radius: 999px; font-weight: 700; z-index: 2; display: inline-flex; align-items: center; gap: 4px; }
            .collection-empty, .collection-error { border: 1px dashed #E5E7EB; border-radius: 16px; padding: 40px 20px; text-align: center; color: #6B7280; }
            html.dark .tool-page :deep(.collection-empty), html.dark .tool-page :deep(.collection-error){ border-color: #3d3d3d; color: #9ca3af; }

            .rank-toolbar { background-color:#ffffff;border-width:1px;border-color:#E5E7EB;border-radius:0.75rem;padding:1rem;box-shadow:0 2px 8px rgba(0,0,0,.08);margin-bottom:1.25rem;.dark &{background-color:#1f2937} .dark &{border-color:#3D3D3D} }
            .rank-chip-wrap { display: flex; gap:8px; overflow-x:auto; padding-bottom:4px; margin-bottom:12px; scrollbar-width:none; }
            .rank-chip-wrap::-webkit-scrollbar{display:none;}
            .rank-chip { flex-shrink:0; padding:6px 14px; border-radius:999px; font-size:12px; font-weight:600; background:#F3F4F6; border:1px solid transparent; cursor:pointer; transition:all 0.2s; }
            html.dark .tool-page :deep(.rank-chip){background:#374151;color:#E5E7EB;}
            .rank-chip.active{background:#4263EB;color:#fff;border-color:#4263EB;}
            .rank-chip:hover{transform:translateY(-1px);}
            .rank-grid { display:grid; grid-template-columns: repeat(1,1fr); gap:12px; }
            @media(min-width:640px){ .rank-grid{grid-template-columns:repeat(2,1fr);gap:14px;} }
            @media(min-width:1024px){ .rank-grid{grid-template-columns:repeat(3,1fr);gap:16px;} }
            .rank-card { background-color:#ffffff;border-width:1px;border-color:#E5E7EB;border-radius:0.75rem;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.08);transition-property:all;transition-duration:150ms;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:200ms;.dark &{background-color:#1f2937} .dark &{border-color:#3D3D3D} }
            .rank-card:hover { transform:translateY(-3px); border-color:#4263EB; box-shadow:0 10px 22px rgba(66,99,235,0.14); }
            .rank-card-media { width:100%;aspect-ratio:4/3;background-color:#F5F7FA;display:flex;align-items:center;justify-content:center;overflow:hidden;.dark &{background-color:#2D2D2D} }
            .rank-card-media img { max-width:100%;max-height:100%;object-fit:contain;cursor:zoom-in; }
            .rank-card-body { padding:0.75rem; }
            .rank-card-name { font-weight:700;font-size:0.875rem;line-height:1.25rem;margin-bottom:0.5rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
            .rank-tag-worth { display:inline-block;padding-left:0.5rem;padding-right:0.5rem;padding-top:0.125rem;padding-bottom:0.125rem;border-radius:9999px;font-size:0.75rem;line-height:1rem;font-weight:700;margin-right:0.5rem; }
            .worth-yes{background-color:#dcfce7;color:#16a34a;.dark &{background-color:rgb(20 83 45/0.3)} .dark &{color:#4ade80}}
            .worth-no{background-color:#fee2e2;color:#ef4444;.dark &{background-color:rgb(127 29 29/0.3)} .dark &{color:#f87171}}

            .redeem-toolbar { background-color:#ffffff;border-width:1px;border-color:#E5E7EB;border-radius:0.75rem;padding:1rem;box-shadow:0 2px 8px rgba(0,0,0,.08);margin-bottom:1.25rem;.dark &{background-color:#1f2937} .dark &{border-color:#3D3D3D} }
            .redeem-chip-wrap { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px; margin-bottom: 12px; scrollbar-width: none; }
            .redeem-chip-wrap::-webkit-scrollbar { display: none; }
            .redeem-chip { flex-shrink: 0; padding: 6px 14px; border-radius: 999px; font-size: 12px; font-weight: 600; background: #F3F4F6; color: #374151; border: 1px solid transparent; cursor: pointer; transition: all 0.2s ease; }
            html.dark .tool-page :deep(.redeem-chip){ background: #374151; color: #E5E7EB; }
            .redeem-chip.active { background: #4263EB; color: #fff; border-color: #4263EB; }
            .redeem-chip:hover { transform: translateY(-1px); }
            .redeem-grid { display: grid; grid-template-columns: repeat(1, 1fr); gap: 12px; }
            @media (min-width: 640px) { .redeem-grid { grid-template-columns: repeat(2, 1fr); gap: 14px; } }
            @media (min-width: 1024px) { .redeem-grid { grid-template-columns: repeat(3, 1fr); gap: 16px; } }
            .redeem-card { background-color:#ffffff;border-width:1px;border-color:#E5E7EB;border-radius:0.75rem;padding:1rem;box-shadow:0 2px 8px rgba(0,0,0,.08);transition-property:all;transition-duration:150ms;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:200ms;.dark &{background-color:#1f2937} .dark &{border-color:#3D3D3D} }
            .redeem-card:hover { transform: translateY(-2px); border-color: #4263EB; box-shadow: 0 8px 20px rgba(66, 99, 235, 0.14); }
            .redeem-card.expired { opacity: 0.6; }
            .redeem-code { font-family:ui-monospace,Menlo,Consolas,monospace;font-size:1rem;line-height:1.5rem;font-weight:700;color:#4263EB;word-break:break-all; }
            .redeem-copy-btn { font-size:0.75rem;line-height:1rem;padding-left:0.625rem;padding-right:0.625rem;padding-top:0.25rem;padding-bottom:0.25rem;border-radius:0.5rem;background-color:#4263EB;color:#ffffff;font-weight:600;transition-property:all;transition-duration:150ms;transition-timing-function:cubic-bezier(.4,0,.2,1);display:flex;align-items:center;gap:0.25rem;flex-shrink:0;&:hover{background-color:rgb(66 99 235/0.9)} }
            .redeem-tag { font-size:0.75rem;line-height:1rem;padding-left:0.5rem;padding-right:0.5rem;padding-top:0.125rem;padding-bottom:0.125rem;border-radius:9999px;font-weight:600; }

            .aq-toolbar { background-color:#ffffff;border-width:1px;border-color:#E5E7EB;border-radius:0.75rem;padding:1rem;box-shadow:0 2px 8px rgba(0,0,0,.08);margin-bottom:1.25rem;.dark &{background-color:#1f2937} .dark &{border-color:#3D3D3D} }
            .aq-grid { display: grid; grid-template-columns: repeat(1, 1fr); gap: 12px; }
            @media (min-width: 640px) { .aq-grid { grid-template-columns: repeat(2, 1fr); gap: 14px; } }
            @media (min-width: 1024px) { .aq-grid { grid-template-columns: repeat(3, 1fr); gap: 16px; } }
            @media (min-width: 1280px) { .aq-grid { grid-template-columns: repeat(4, 1fr); } }
            .aq-card { background-color:#ffffff;border-width:1px;border-color:#E5E7EB;border-radius:0.75rem;padding:1rem;box-shadow:0 2px 8px rgba(0,0,0,.08);transition-property:all;transition-duration:150ms;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:200ms;.dark &{background-color:#1f2937} .dark &{border-color:#3D3D3D} }
            .aq-card:hover { transform: translateY(-2px); border-color: #4263EB; box-shadow: 0 8px 20px rgba(66, 99, 235, 0.14); }
            .aq-rarity { font-size:0.75rem;line-height:1rem;padding-left:0.5rem;padding-right:0.5rem;padding-top:0.125rem;padding-bottom:0.125rem;border-radius:9999px;font-weight:600; }

            .wzry-toolbar { background-color:#ffffff;border-width:1px;border-color:#E5E7EB;border-radius:0.75rem;padding:0.75rem;box-shadow:0 2px 8px rgba(0,0,0,.08);margin-bottom:1.25rem;.dark &{background-color:#1f2937} .dark &{border-color:#3D3D3D} }
            .wzry-platform-grid { display: grid; grid-template-columns: repeat(1, 1fr); gap: 12px; }
            @media (min-width: 640px) { .wzry-platform-grid { grid-template-columns: repeat(2, 1fr); gap: 14px; } }
            @media (min-width: 1024px) { .wzry-platform-grid { grid-template-columns: repeat(4, 1fr); gap: 16px; } }
            .wzry-platform-card { background-color:#ffffff;border-width:1px;border-color:#E5E7EB;border-radius:0.75rem;padding:1rem;box-shadow:0 2px 8px rgba(0,0,0,.08);transition-property:all;transition-duration:150ms;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:200ms;.dark &{background-color:#1f2937} .dark &{border-color:#3D3D3D} }
            .wzry-platform-card:hover { transform: translateY(-3px); border-color: #4263EB; box-shadow: 0 10px 22px rgba(66, 99, 235, 0.14); }
            .wzry-gb-row { border-radius:0.5rem;padding-left:0.75rem;padding-right:0.75rem;padding-top:0.5rem;padding-bottom:0.5rem;margin-bottom:0.5rem;display:flex;align-items:center;justify-content:space-between;background-color:#fffbeb;.dark &{background-color:rgb(120 53 15/0.2)} }
            .wzry-row { display:flex;justify-content:space-between;gap:0.5rem;font-size:0.75rem;line-height:1rem; }

            .wzry-filter-input { font-size:0.75rem;line-height:1rem;padding-left:0.75rem;padding-right:0.75rem;padding-top:0.375rem;padding-bottom:0.375rem;border-radius:0.5rem;border-width:1px;border-color:#E5E7EB;background-color:#ffffff;color:#374151;transition-property:all;transition-duration:150ms;transition-timing-function:cubic-bezier(.4,0,.2,1);.dark &{border-color:#3D3D3D} .dark &{background-color:#1f2937} .dark &{color:#E0E0E0} &:focus{outline:2px solid transparent;outline-offset:2px} font-family: inherit; }
            .wzry-filter-input:focus { border-color: #4263EB; box-shadow: 0 0 0 3px rgba(66, 99, 235, 0.12); }
            .wzry-filter-label { font-size:0.75rem;line-height:1rem;font-weight:600;color:#6B7280;.dark &{color:#A0A0A0} }

            .wzry-tier-section { margin-bottom: 18px; }
            .wzry-tier-header { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
            .wzry-tier-badge {
                font-size: 13px; font-weight: 800;
                padding: 4px 12px; border-radius: 8px;
                color: #fff; letter-spacing: 0.5px;
            }
            .wzry-tier-badge.T0 { background: linear-gradient(135deg, #ef4444, #f97316); box-shadow: 0 3px 10px rgba(239,68,68,0.35); }
            .wzry-tier-badge.T0_5 { background: linear-gradient(135deg, #f97316, #f59e0b); box-shadow: 0 3px 10px rgba(249,115,22,0.35); }
            .wzry-tier-badge.T1 { background: linear-gradient(135deg, #f59e0b, #eab308); box-shadow: 0 3px 10px rgba(245,158,11,0.35); }
            .wzry-tier-badge.T2 { background: linear-gradient(135deg, #3b82f6, #06b6d4); box-shadow: 0 3px 10px rgba(59,130,246,0.35); }
            .wzry-tier-badge.T3 { background: linear-gradient(135deg, #64748b, #94a3b8); box-shadow: 0 3px 10px rgba(100,116,139,0.35); }
            .wzry-tier-badge.T4 { background: linear-gradient(135deg, #9ca3af, #6b7280); box-shadow: 0 3px 10px rgba(156,163,175,0.35); }
            .wzry-tier-badge.other { background: #4263EB; box-shadow: 0 3px 10px rgba(66,99,235,0.35); }

            .wzry-voice-grid { display: grid; grid-template-columns: repeat(1, 1fr); gap: 10px; }
            @media (min-width: 640px) { .wzry-voice-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; } }
            @media (min-width: 1024px) { .wzry-voice-grid { grid-template-columns: repeat(3, 1fr); gap: 14px; } }
            .wzry-voice-play {
                width: 36px; height: 36px; border-radius: 50%;
                background: #4263EB; color: #fff;
                display: flex; align-items: center; justify-content: center;
                flex-shrink: 0; font-size: 13px; cursor: pointer;
                transition: all 0.2s ease;
            }
            .wzry-voice-play:hover { transform: scale(1.06); box-shadow: 0 4px 12px rgba(66, 99, 235, 0.32); }
            .wzry-voice-play.playing { background: #10B981; }
            .wzry-voice-card { background-color:#ffffff;border-width:1px;border-color:#E5E7EB;border-radius:0.75rem;padding:0.75rem;box-shadow:0 2px 8px rgba(0,0,0,.08);transition-property:all;transition-duration:150ms;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:200ms;.dark &{background-color:#1f2937} .dark &{border-color:#3D3D3D} }
            .wzry-voice-card:hover { border-color: #4263EB; box-shadow: 0 6px 18px rgba(66, 99, 235, 0.14); }

            .equip-type-tag { font-size:10px;padding-left:0.375rem;padding-right:0.375rem;padding-top:0.125rem;padding-bottom:0.125rem;border-radius:9999px;font-weight:700; }
            .equip-type-shoes { background-color:#dbeafe;color:#2563eb;.dark &{background-color:rgb(30 58 138/0.3)} .dark &{color:#60a5fa} }
            .equip-type-attack { background-color:#fee2e2;color:#dc2626;.dark &{background-color:rgb(127 29 29/0.3)} .dark &{color:#f87171} }
            .equip-type-defense { background-color:#dcfce7;color:#16a34a;.dark &{background-color:rgb(20 83 45/0.3)} .dark &{color:#4ade80} }
            .equip-type-magic { background-color:#f3e8ff;color:#9333ea;.dark &{background-color:rgb(88 28 135/0.3)} .dark &{color:#c084fc} }
            .equip-type-jungle { background-color:#ffedd5;color:#ea580c;.dark &{background-color:rgb(124 45 18/0.3)} .dark &{color:#fb923c} }
            .equip-type-support { background-color:#cffafe;color:#0891b2;.dark &{background-color:rgb(22 78 99/0.3)} .dark &{color:#22d3ee} }
            .equip-type-other { background-color:#f3f4f6;color:#4b5563;.dark &{background-color:#374151} .dark &{color:#d1d5db} }
            .equip-pos-bar { height:0.375rem;border-radius:9999px;background-color:#F5F7FA;overflow:hidden;flex-shrink:0;.dark &{background-color:#2D2D2D} }
            .equip-pos-bar-fill { height:100%;border-radius:9999px;background-color:#4263EB; }

            .steam-search-grid { display: grid; grid-template-columns: 1fr; gap: 12px; }
            @media (min-width: 640px) { .steam-search-grid { gap: 14px; } }
            @media (min-width: 1024px) { .steam-search-grid { gap: 16px; } }

            .steam-search-card { overflow: hidden; max-width: 100%; min-width: 0; cursor: pointer; }
            .steam-search-card .card-cover {
                width: 100%; height: 160px;
                background: #f3f4f6; border-radius: 10px; overflow: hidden;
                display: flex; align-items: center; justify-content: center;
            }
            html.dark .tool-page :deep(.steam-search-card .card-cover){ background: #374151; }
            @media (min-width: 640px) { .steam-search-card .card-cover { height: 200px; } }
            @media (min-width: 1024px) { .steam-search-card .card-cover { height: 240px; } }

            /* Steam 在线TOP：紧凑响应式网格 */
            .steam-top-grid {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 8px;
            }
            @media (min-width: 640px) { .steam-top-grid { grid-template-columns: repeat(3, 1fr); gap: 10px; } }
            @media (min-width: 1024px) { .steam-top-grid { grid-template-columns: repeat(4, 1fr); gap: 12px; } }
            @media (min-width: 1280px) { .steam-top-grid { grid-template-columns: repeat(5, 1fr); gap: 12px; } }

            .steam-top-card {
                padding: 10px !important;
                display: flex;
                flex-direction: column;
                gap: 6px;
                min-width: 0;
                overflow: hidden;
            }
            .steam-top-card .rank-badge {
                width: 22px; height: 22px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 11px;
                font-weight: 800;
                flex-shrink: 0;
            }
            .steam-top-card .name-text {
                font-size: 12px;
                font-weight: 700;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                line-height: 1.2;
            }
            .steam-top-card .id-text {
                font-size: 10px;
                color: #6B7280;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            html.dark .tool-page :deep(.steam-top-card .id-text){ color: #A0A0A0; }
            .steam-top-card .peak-box {
                border-radius: 8px;
                padding: 6px 8px;
                background: linear-gradient(90deg, rgba(66,99,235,0.08), rgba(66,99,235,0.03));
                border: 1px solid rgba(66,99,235,0.15);
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 4px;
            }
            html.dark .tool-page :deep(.steam-top-card .peak-box){
                background: linear-gradient(90deg, rgba(66,99,235,0.2), rgba(66,99,235,0.08));
                border-color: rgba(66,99,235,0.3);
            }
            .steam-top-card .peak-label {
                font-size: 9px;
                font-weight: 600;
                color: #6B7280;
                white-space: nowrap;
            }
            html.dark .tool-page :deep(.steam-top-card .peak-label){ color: #A0A0A0; }
            .steam-top-card .peak-value {
                font-size: 12px;
                font-weight: 800;
                color: #4263EB;
                white-space: nowrap;
            }

            /* Steam 特惠 / 热销新品卡片网格 */
            .steam-list-grid {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 10px;
            }
            @media (min-width: 640px) { .steam-list-grid { grid-template-columns: repeat(3, 1fr); gap: 12px; } }
            @media (min-width: 1024px) { .steam-list-grid { grid-template-columns: repeat(4, 1fr); gap: 14px; } }
            @media (min-width: 1280px) { .steam-list-grid { grid-template-columns: repeat(5, 1fr); gap: 14px; } }

            .steam-list-card {
                padding: 10px !important;
                display: flex;
                flex-direction: column;
                gap: 6px;
                min-width: 0;
                overflow: hidden;
                cursor: pointer;
            }
            .steam-list-card .cover-box {
                width: 100%;
                aspect-ratio: 460 / 215;
                background: #f3f4f6;
                border-radius: 8px;
                overflow: hidden;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            html.dark .tool-page :deep(.steam-list-card .cover-box){ background: #374151; }
            .steam-list-card .cover-box img {
                width: 100%; height: 100%; object-fit: cover;
            }
            .steam-list-card .name-text {
                font-size: 12px;
                font-weight: 700;
                line-height: 1.3;
                display: -webkit-box;
                -webkit-line-clamp: 2;
                -webkit-box-orient: vertical;
                overflow: hidden;
            }
            .steam-list-card .price-row {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 4px;
                flex-wrap: wrap;
            }
            .steam-list-card .price-now {
                font-size: 12px;
                font-weight: 800;
                color: #4263EB;
            }
            .steam-list-card .price-now.discount { color: #059669; }
            html.dark .tool-page :deep(.steam-list-card .price-now.discount){ color: #34d399; }
            .steam-list-card .price-old {
                font-size: 9px;
                color: #6B7280;
                text-decoration: line-through;
            }
            html.dark .tool-page :deep(.steam-list-card .price-old){ color: #A0A0A0; }
            .steam-list-card .discount-tag {
                font-size: 9px;
                font-weight: 800;
                padding: 2px 6px;
                border-radius: 999px;
                background: #DCFCE7;
                color: #059669;
                white-space: nowrap;
            }
            html.dark .tool-page :deep(.steam-list-card .discount-tag){
                background: rgba(16,185,129,0.2);
                color: #34d399;
            }
        }.tool-page :deep(.roco-attr-tag){ font-size: 10px; padding: 2px 8px; border-radius: 999px; font-weight: 700; display: inline-block; white-space: nowrap; }.tool-page :deep(.roco-cat-tag){ font-size: 10px; padding: 2px 8px; border-radius: 999px; font-weight: 700; display: inline-block; white-space: nowrap; }.tool-page :deep(.roco-cat-attack){ background: rgba(239,68,68,0.12); color: #dc2626; }html.dark .tool-page :deep(.roco-cat-attack){ background: rgba(239,68,68,0.2); color: #f87171; }.tool-page :deep(.roco-cat-magic){ background: rgba(147,51,234,0.12); color: #9333ea; }html.dark .tool-page :deep(.roco-cat-magic){ background: rgba(147,51,234,0.2); color: #c084fc; }.tool-page :deep(.roco-cat-status){ background: rgba(59,130,246,0.12); color: #2563eb; }html.dark .tool-page :deep(.roco-cat-status){ background: rgba(59,130,246,0.2); color: #60a5fa; }.tool-page :deep(.roco-cat-defense){ background: rgba(16,185,129,0.12); color: #059669; }html.dark .tool-page :deep(.roco-cat-defense){ background: rgba(16,185,129,0.2); color: #34d399; }.tool-page :deep(.roco-cat-other){ background: rgba(107,114,128,0.12); color: #6b7280; }html.dark .tool-page :deep(.roco-cat-other){ background: rgba(107,114,128,0.2); color: #9ca3af; }.tool-page :deep(.roco-nature-up){ background: rgba(16,185,129,0.12); color: #059669; }html.dark .tool-page :deep(.roco-nature-up){ background: rgba(16,185,129,0.2); color: #34d399; }.tool-page :deep(.roco-nature-down){ background: rgba(239,68,68,0.12); color: #dc2626; }html.dark .tool-page :deep(.roco-nature-down){ background: rgba(239,68,68,0.2); color: #f87171; }.tool-page :deep(.roco-nature-name){ background: rgba(66,99,235,0.12); color: #4263EB; }html.dark .tool-page :deep(.roco-nature-name){ background: rgba(66,99,235,0.2); color: #818cf8; }.tool-page :deep(.roco-term-cat){ font-size: 10px; padding: 2px 10px; border-radius: 999px; font-weight: 700; display: inline-block; white-space: nowrap; }.tool-page :deep(.roco-term-cat-印记){ background: rgba(147,51,234,0.12); color: #9333ea; }html.dark .tool-page :deep(.roco-term-cat-印记){ background: rgba(147,51,234,0.2); color: #c084fc; }.tool-page :deep(.roco-term-cat-负面){ background: rgba(239,68,68,0.12); color: #dc2626; }html.dark .tool-page :deep(.roco-term-cat-负面){ background: rgba(239,68,68,0.2); color: #f87171; }.tool-page :deep(.roco-term-cat-天气){ background: rgba(59,130,246,0.12); color: #2563eb; }html.dark .tool-page :deep(.roco-term-cat-天气){ background: rgba(59,130,246,0.2); color: #60a5fa; }.tool-page :deep(.roco-term-cat-其他){ background: rgba(107,114,128,0.12); color: #6b7280; }html.dark .tool-page :deep(.roco-term-cat-其他){ background: rgba(107,114,128,0.2); color: #9ca3af; }.tool-page :deep(.roco-dict-media){ width: 100%; aspect-ratio: 1/1; background: linear-gradient(180deg, #f7f9fc 0%, #eef2ff 100%); display:flex; align-items:center; justify-content:center; overflow:hidden; position:relative; border-radius: 10px; }html.dark .tool-page :deep(.roco-dict-media){ background: linear-gradient(180deg, #2a2d3e 0%, #1f2233 100%); }.tool-page :deep(.roco-dict-media img){ max-width: 100%; max-height: 100%; object-fit: contain; cursor: zoom-in; }.tool-page :deep(.ak-rarity-star){ color: #f59e0b; font-size: 12px; letter-spacing: 1px; }.tool-page :deep(.ak-prof-tag){ font-size: 10px; padding: 2px 10px; border-radius: 999px; font-weight: 700; display: inline-block; white-space: nowrap; }.tool-page :deep(.ak-prof-先锋){ background: rgba(16,185,129,0.12); color: #059669; }html.dark .tool-page :deep(.ak-prof-先锋){ background: rgba(16,185,129,0.2); color: #34d399; }.tool-page :deep(.ak-prof-近卫){ background: rgba(239,68,68,0.12); color: #dc2626; }html.dark .tool-page :deep(.ak-prof-近卫){ background: rgba(239,68,68,0.2); color: #f87171; }.tool-page :deep(.ak-prof-重装){ background: rgba(59,130,246,0.12); color: #2563eb; }html.dark .tool-page :deep(.ak-prof-重装){ background: rgba(59,130,246,0.2); color: #60a5fa; }.tool-page :deep(.ak-prof-狙击){ background: rgba(147,51,234,0.12); color: #9333ea; }html.dark .tool-page :deep(.ak-prof-狙击){ background: rgba(147,51,234,0.2); color: #c084fc; }.tool-page :deep(.ak-prof-术师){ background: rgba(236,72,153,0.12); color: #db2777; }html.dark .tool-page :deep(.ak-prof-术师){ background: rgba(236,72,153,0.2); color: #f472b6; }.tool-page :deep(.ak-prof-医疗){ background: rgba(20,184,166,0.12); color: #0d9488; }html.dark .tool-page :deep(.ak-prof-医疗){ background: rgba(20,184,166,0.2); color: #2dd4bf; }.tool-page :deep(.ak-prof-辅助){ background: rgba(245,158,11,0.12); color: #d97706; }html.dark .tool-page :deep(.ak-prof-辅助){ background: rgba(245,158,11,0.2); color: #fbbf24; }.tool-page :deep(.ak-prof-特种){ background: rgba(107,114,128,0.12); color: #4b5563; }html.dark .tool-page :deep(.ak-prof-特种){ background: rgba(107,114,128,0.2); color: #9ca3af; }.tool-page :deep(.ak-prof-其他){ background: rgba(66,99,235,0.12); color: #4263EB; }html.dark .tool-page :deep(.ak-prof-其他){ background: rgba(66,99,235,0.2); color: #818cf8; }.tool-page :deep(.ak-material-rarity-0){ background: rgba(107,114,128,0.15); color: #6b7280; }html.dark .tool-page :deep(.ak-material-rarity-0){ background: rgba(107,114,128,0.25); color: #9ca3af; }.tool-page :deep(.ak-material-rarity-1){ background: rgba(34,197,94,0.15); color: #16a34a; }html.dark .tool-page :deep(.ak-material-rarity-1){ background: rgba(34,197,94,0.25); color: #4ade80; }.tool-page :deep(.ak-material-rarity-2){ background: rgba(59,130,246,0.15); color: #2563eb; }html.dark .tool-page :deep(.ak-material-rarity-2){ background: rgba(59,130,246,0.25); color: #60a5fa; }.tool-page :deep(.ak-material-rarity-3){ background: rgba(147,51,234,0.15); color: #9333ea; }html.dark .tool-page :deep(.ak-material-rarity-3){ background: rgba(147,51,234,0.25); color: #c084fc; }.tool-page :deep(.ak-material-rarity-4){ background: rgba(245,158,11,0.15); color: #d97706; }html.dark .tool-page :deep(.ak-material-rarity-4){ background: rgba(245,158,11,0.25); color: #fbbf24; }.tool-page :deep(.ak-material-rarity-5){ background: rgba(239,68,68,0.15); color: #dc2626; }html.dark .tool-page :deep(.ak-material-rarity-5){ background: rgba(239,68,68,0.25); color: #f87171; }.tool-page :deep(.steam-type-tag){ font-size: 10px; padding: 2px 10px; border-radius: 999px; font-weight: 700; display: inline-block; white-space: nowrap; }.tool-page :deep(/* xjdh-local-css: Tailwind/FontAwesome 外链已本地化 */
*),.tool-page :deep(::before),.tool-page :deep(::after){box-sizing:border-box;border:0 solid #e5e7eb}.tool-page{line-height:1.5;-webkit-text-size-adjust:100%;font-family:ui-sans-serif,system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif}.tool-page{margin:0;line-height:inherit}.tool-page :deep(h1),.tool-page :deep(h2),.tool-page :deep(h3),.tool-page :deep(h4),.tool-page :deep(h5),.tool-page :deep(h6),.tool-page :deep(p),.tool-page :deep(figure),.tool-page :deep(blockquote),.tool-page :deep(dl),.tool-page :deep(dd){margin:0}.tool-page :deep(ul),.tool-page :deep(ol){list-style:none;margin:0;padding:0}.tool-page :deep(a){color:inherit;text-decoration:inherit}.tool-page :deep(button),.tool-page :deep(input),.tool-page :deep(select),.tool-page :deep(textarea){font:inherit;color:inherit;margin:0;padding:0;background:transparent}.tool-page :deep(button){cursor:pointer}.tool-page :deep(img),.tool-page :deep(video){max-width:100%;height:auto;display:block}.tool-page :deep(table){border-collapse:collapse}.tool-page :deep(textarea){resize:vertical}.tool-page :deep(::placeholder){color:#9ca3af;opacity:1}.tool-page :deep(.-translate-x-1\/2){--tw-tx:-50%;transform:translate(var(--tw-tx,0),var(--tw-ty,0)) rotate(var(--tw-r,0)) scale(var(--tw-sx,1),var(--tw-sy,1))}.tool-page :deep(.absolute){position:absolute}.tool-page :deep(.accent-primary){accent-color:#4263EB}.tool-page :deep(.animate-spin){animation:tw-spin 1s linear infinite}.tool-page :deep(.aspect-\[4\/3\]){aspect-ratio:4/3}.tool-page :deep(.backdrop-blur-sm){backdrop-filter:blur(4px)}.tool-page :deep(.bg-amber-100){background-color:#fef3c7}.tool-page :deep(.bg-amber-50){background-color:#fffbeb}.tool-page :deep(.bg-black\/75){background-color:rgb(0 0 0/0.75)}.tool-page :deep(.bg-black\/95){background-color:rgb(0 0 0/0.95)}.tool-page :deep(.bg-blue-100){background-color:#dbeafe}.tool-page :deep(.bg-cyan-100){background-color:#cffafe}.tool-page :deep(.bg-gradient-to-r){background-image:linear-gradient(to right,var(--tw-from,transparent),var(--tw-to,transparent))}.tool-page :deep(.bg-gray-100){background-color:#f3f4f6}.tool-page :deep(.bg-green-100){background-color:#dcfce7}.tool-page :deep(.bg-green-500){background-color:#22c55e}.tool-page :deep(.bg-orange-100){background-color:#ffedd5}.tool-page :deep(.bg-primary){background-color:#4263EB}.tool-page :deep(.bg-primary\/10){background-color:rgb(66 99 235/0.1)}.tool-page :deep(.bg-primary\/5){background-color:rgb(66 99 235/0.05)}.tool-page :deep(.bg-purple-100){background-color:#f3e8ff}.tool-page :deep(.bg-red-100){background-color:#fee2e2}.tool-page :deep(.bg-red-500\/80){background-color:rgb(239 68 68/0.8)}.tool-page :deep(.bg-secondary){background-color:#F5F7FA}.tool-page :deep(.bg-secondary\/40){background-color:rgb(245 247 250/0.4)}.tool-page :deep(.bg-secondary\/50){background-color:rgb(245 247 250/0.5)}.tool-page :deep(.bg-secondary\/60){background-color:rgb(245 247 250/0.6)}.tool-page :deep(.bg-white){background-color:#ffffff}.tool-page :deep(.bg-white\/90){background-color:rgb(255 255 255/0.9)}.tool-page :deep(.bg-yellow-100){background-color:#fef9c3}.tool-page :deep(.border){border-width:1px}.tool-page :deep(.border-3){border-width:3px}.tool-page :deep(.border-b){border-bottom-width:1px}.tool-page :deep(.border-b-2){border-bottom-width:2px}.tool-page :deep(.border-neutral){border-color:#E5E7EB}.tool-page :deep(.border-primary\/20){border-color:rgb(66 99 235/0.2)}.tool-page :deep(.border-t){border-top-width:1px}.tool-page :deep(.border-t-primary){border-top-color:#4263EB}.tool-page :deep(.border-transparent){border-color:transparent}.tool-page :deep(.break-all){word-break:break-all}.tool-page :deep(.break-words){overflow-wrap:break-word}.tool-page :deep(.card-shadow){box-shadow:0 2px 8px rgba(0,0,0,.08)}.tool-page :deep(.container){width:100%}.tool-page :deep(.cursor-pointer){cursor:pointer}.tool-page :deep(.cursor-zoom-in){cursor:zoom-in}html.dark .tool-page :deep(.dark\:bg-amber-900\/20){background-color:rgb(120 53 15/0.2)}html.dark .tool-page :deep(.dark\:bg-amber-900\/30){background-color:rgb(120 53 15/0.3)}html.dark .tool-page :deep(.dark\:bg-blue-900\/30){background-color:rgb(30 58 138/0.3)}html.dark .tool-page :deep(.dark\:bg-cyan-900\/30){background-color:rgb(22 78 99/0.3)}html.dark .tool-page :deep(.dark\:bg-darkSecondary){background-color:#2D2D2D}html.dark .tool-page :deep(.dark\:bg-darkSecondary\/40){background-color:rgb(45 45 45/0.4)}html.dark .tool-page :deep(.dark\:bg-darkSecondary\/50){background-color:rgb(45 45 45/0.5)}html.dark .tool-page :deep(.dark\:bg-darkSecondary\/60){background-color:rgb(45 45 45/0.6)}html.dark .tool-page :deep(.dark\:bg-gray-700){background-color:#374151}html.dark .tool-page :deep(.dark\:bg-gray-800){background-color:#1f2937}html.dark .tool-page :deep(.dark\:bg-gray-800\/90){background-color:rgb(31 41 55/0.9)}html.dark .tool-page :deep(.dark\:bg-gray-900){background-color:#111827}html.dark .tool-page :deep(.dark\:bg-gray-900\/90){background-color:rgb(17 24 39/0.9)}html.dark .tool-page :deep(.dark\:bg-green-900\/30){background-color:rgb(20 83 45/0.3)}html.dark .tool-page :deep(.dark\:bg-orange-900\/30){background-color:rgb(124 45 18/0.3)}html.dark .tool-page :deep(.dark\:bg-primary\/10){background-color:rgb(66 99 235/0.1)}html.dark .tool-page :deep(.dark\:bg-primary\/20){background-color:rgb(66 99 235/0.2)}html.dark .tool-page :deep(.dark\:bg-purple-900\/30){background-color:rgb(88 28 135/0.3)}html.dark .tool-page :deep(.dark\:bg-red-900\/30){background-color:rgb(127 29 29/0.3)}html.dark .tool-page :deep(.dark\:bg-yellow-900\/30){background-color:rgb(113 63 18/0.3)}html.dark .tool-page :deep(.dark\:border-darkNeutral){border-color:#3D3D3D}html.dark .tool-page :deep(.dark\:from-primary\/20){--tw-from:rgb(66 99 235/0.2)}html.dark .tool-page :deep(.dark\:hidden){display:none}html.dark .tool-page :deep(.dark\:hover\:bg-darkNeutral:hover){background-color:#3D3D3D}html.dark .tool-page :deep(.dark\:inline-block){display:inline-block}html.dark .tool-page :deep(.dark\:text-amber-400){color:#fbbf24}html.dark .tool-page :deep(.dark\:text-blue-400){color:#60a5fa}html.dark .tool-page :deep(.dark\:text-cyan-400){color:#22d3ee}html.dark .tool-page :deep(.dark\:text-darkNeutral){color:#3D3D3D}html.dark .tool-page :deep(.dark\:text-darkTextPrimary){color:#E0E0E0}html.dark .tool-page :deep(.dark\:text-darkTextSecondary){color:#A0A0A0}html.dark .tool-page :deep(.dark\:text-gray-300){color:#d1d5db}html.dark .tool-page :deep(.dark\:text-green-400){color:#4ade80}html.dark .tool-page :deep(.dark\:text-indigo-400){color:#818cf8}html.dark .tool-page :deep(.dark\:text-orange-400){color:#fb923c}html.dark .tool-page :deep(.dark\:text-purple-400){color:#c084fc}html.dark .tool-page :deep(.dark\:text-red-400){color:#f87171}html.dark .tool-page :deep(.dark\:text-yellow-400){color:#facc15}html.dark .tool-page :deep(.dark\:to-primary\/10){--tw-to:rgb(66 99 235/0.1)}.tool-page :deep(.duration-200){transition-duration:200ms}.tool-page :deep(.duration-300){transition-duration:300ms}.tool-page :deep(.fixed){position:fixed}.tool-page :deep(.flex){display:flex}.tool-page :deep(.flex-1){flex:1 1 0%}.tool-page :deep(.flex-col){flex-direction:column}.tool-page :deep(.flex-grow){flex-grow:1}.tool-page :deep(.flex-nowrap){flex-wrap:nowrap}.tool-page :deep(.flex-shrink-0){flex-shrink:0}.tool-page :deep(.flex-wrap){flex-wrap:wrap}.tool-page :deep(.focus\:border-primary:focus){border-color:#4263EB}.tool-page :deep(.focus\:outline-none:focus){outline:2px solid transparent;outline-offset:2px}.tool-page :deep(.focus\:search-focus:focus){box-shadow:0 0 0 3px rgba(66,99,235,.1)}.tool-page :deep(.font-bold){font-weight:700}.tool-page :deep(.font-medium){font-weight:500}.tool-page :deep(.font-mono){font-family:ui-monospace,Menlo,Consolas,monospace}.tool-page :deep(.font-normal){font-weight:400}.tool-page :deep(.font-semibold){font-weight:600}.tool-page :deep(.from-primary\/10){--tw-from:rgb(66 99 235/0.1)}.tool-page :deep(.gap-1){gap:0.25rem}.tool-page :deep(.gap-1\.5){gap:0.375rem}.tool-page :deep(.gap-2){gap:0.5rem}.tool-page :deep(.gap-3){gap:0.75rem}.tool-page :deep(.gap-4){gap:1rem}.tool-page :deep(.gap-6){gap:1.5rem}.tool-page :deep(.grid){display:grid}.tool-page :deep(.grid-cols-2){grid-template-columns:repeat(2,minmax(0,1fr))}.tool-page :deep(.grid-cols-3){grid-template-columns:repeat(3,minmax(0,1fr))}.tool-page :deep(.h-1\.5){height:0.375rem}.tool-page :deep(.h-10){height:2.5rem}.tool-page :deep(.h-12){height:3rem}.tool-page :deep(.h-14){height:3.5rem}.tool-page :deep(.h-2){height:0.5rem}.tool-page :deep(.h-20){height:5rem}.tool-page :deep(.h-3\.5){height:0.875rem}.tool-page :deep(.h-4){height:1rem}.tool-page :deep(.h-6){height:1.5rem}.tool-page :deep(.h-8){height:2rem}.tool-page :deep(.h-9){height:2.25rem}.tool-page :deep(.h-full){height:100%}.tool-page :deep(.hidden){display:none}.tool-page :deep(.hover\:-translate-y-0\.5:hover){--tw-ty:-0.125rem;transform:translate(var(--tw-tx,0),var(--tw-ty,0)) rotate(var(--tw-r,0)) scale(var(--tw-sx,1),var(--tw-sy,1))}.tool-page :deep(.hover\:bg-neutral:hover){background-color:#E5E7EB}.tool-page :deep(.hover\:bg-primary:hover){background-color:#4263EB}.tool-page :deep(.hover\:bg-primary\/90:hover){background-color:rgb(66 99 235/0.9)}.tool-page :deep(.hover\:opacity-90:hover){opacity:0.9}.tool-page :deep(.hover\:text-primary:hover){color:#4263EB}.tool-page :deep(.hover\:text-white:hover){color:#ffffff}.tool-page :deep(.hover\:underline:hover){text-decoration-line:underline}.tool-page :deep(.inline-block){display:inline-block}.tool-page :deep(.inline-flex){display:inline-flex}.tool-page :deep(.inset-0){inset:0}.tool-page :deep(.items-center){align-items:center}.tool-page :deep(.items-end){align-items:flex-end}.tool-page :deep(.items-start){align-items:flex-start}.tool-page :deep(.justify-between){justify-content:space-between}.tool-page :deep(.justify-center){justify-content:center}.tool-page :deep(.justify-end){justify-content:flex-end}.tool-page :deep(.justify-start){justify-content:flex-start}.tool-page :deep(.last\:border-0:last-child){border-width:0px}.tool-page :deep(.last\:mb-0:last-child){margin-bottom:0px}.tool-page :deep(.leading-relaxed){line-height:1.625}.tool-page :deep(.left-1\/2){left:50%}.tool-page :deep(.line-clamp-2){display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}.tool-page :deep(.line-through){text-decoration-line:line-through}.tool-page :deep(.max-h-72){max-height:18rem}.tool-page :deep(.max-h-\[88vh\]){max-height:88vh}.tool-page :deep(.max-h-\[90vh\]){max-height:90vh}.tool-page :deep(.max-h-full){max-height:100%}.tool-page :deep(.max-w-2xl){max-width:42rem}.tool-page :deep(.max-w-\[120px\]){max-width:120px}.tool-page :deep(.max-w-\[55\%\]){max-width:55%}.tool-page :deep(.max-w-\[90vw\]){max-width:90vw}.tool-page :deep(.max-w-full){max-width:100%}.tool-page :deep(.max-w-md){max-width:28rem}.tool-page :deep(.mb-0\.5){margin-bottom:0.125rem}.tool-page :deep(.mb-1){margin-bottom:0.25rem}.tool-page :deep(.mb-1\.5){margin-bottom:0.375rem}.tool-page :deep(.mb-2){margin-bottom:0.5rem}.tool-page :deep(.mb-2\.5){margin-bottom:0.625rem}.tool-page :deep(.mb-3){margin-bottom:0.75rem}.tool-page :deep(.mb-4){margin-bottom:1rem}.tool-page :deep(.mb-5){margin-bottom:1.25rem}.tool-page :deep(.mb-6){margin-bottom:1.5rem}
@media(min-width:768px){.tool-page :deep(.md\:grid-cols-2){grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:768px){.tool-page :deep(.md\:grid-cols-4){grid-template-columns:repeat(4,minmax(0,1fr))}}.tool-page :deep(.min-h-screen){min-height:100vh}.tool-page :deep(.min-w-0){min-width:0}.tool-page :deep(.min-w-\[60px\]){min-width:60px}.tool-page :deep(.ml-1){margin-left:0.25rem}.tool-page :deep(.ml-2){margin-left:0.5rem}.tool-page :deep(.ml-auto){margin-left:auto}.tool-page :deep(.mr-0\.5){margin-right:0.125rem}.tool-page :deep(.mr-1){margin-right:0.25rem}.tool-page :deep(.mr-1\.5){margin-right:0.375rem}.tool-page :deep(.mr-2){margin-right:0.5rem}.tool-page :deep(.mt-0\.5){margin-top:0.125rem}.tool-page :deep(.mt-1){margin-top:0.25rem}.tool-page :deep(.mt-1\.5){margin-top:0.375rem}.tool-page :deep(.mt-2){margin-top:0.5rem}.tool-page :deep(.mt-3){margin-top:0.75rem}.tool-page :deep(.mt-4){margin-top:1rem}.tool-page :deep(.mx-auto){margin-left:auto;margin-right:auto}.tool-page :deep(.object-contain){object-fit:contain}.tool-page :deep(.object-cover){object-fit:cover}.tool-page :deep(.opacity-80){opacity:0.8}.tool-page :deep(.overflow-hidden){overflow:hidden}.tool-page :deep(.overflow-x-auto){overflow-x:auto}.tool-page :deep(.overflow-y-auto){overflow-y:auto}.tool-page :deep(.p-3){padding:0.75rem}.tool-page :deep(.p-4){padding:1rem}.tool-page :deep(.p-5){padding:1.25rem}.tool-page :deep(.pb-3){padding-bottom:0.75rem}.tool-page :deep(.pr-14){padding-right:3.5rem}.tool-page :deep(.pt-2){padding-top:0.5rem}.tool-page :deep(.pt-3){padding-top:0.75rem}.tool-page :deep(.pt-4){padding-top:1rem}.tool-page :deep(.pt-5){padding-top:1.25rem}.tool-page :deep(.px-1\.5){padding-left:0.375rem;padding-right:0.375rem}.tool-page :deep(.px-2){padding-left:0.5rem;padding-right:0.5rem}.tool-page :deep(.px-2\.5){padding-left:0.625rem;padding-right:0.625rem}.tool-page :deep(.px-3){padding-left:0.75rem;padding-right:0.75rem}.tool-page :deep(.px-4){padding-left:1rem;padding-right:1rem}.tool-page :deep(.px-5){padding-left:1.25rem;padding-right:1.25rem}.tool-page :deep(.py-0\.5){padding-top:0.125rem;padding-bottom:0.125rem}.tool-page :deep(.py-1){padding-top:0.25rem;padding-bottom:0.25rem}.tool-page :deep(.py-1\.5){padding-top:0.375rem;padding-bottom:0.375rem}.tool-page :deep(.py-12){padding-top:3rem;padding-bottom:3rem}.tool-page :deep(.py-2){padding-top:0.5rem;padding-bottom:0.5rem}.tool-page :deep(.py-2\.5){padding-top:0.625rem;padding-bottom:0.625rem}.tool-page :deep(.py-3){padding-top:0.75rem;padding-bottom:0.75rem}.tool-page :deep(.py-4){padding-top:1rem;padding-bottom:1rem}.tool-page :deep(.py-8){padding-top:2rem;padding-bottom:2rem}.tool-page :deep(.relative){position:relative}.tool-page :deep(.right-3){right:0.75rem}.tool-page :deep(.right-4){right:1rem}.tool-page :deep(.rounded){border-radius:0.25rem}.tool-page :deep(.rounded-2xl){border-radius:1rem}.tool-page :deep(.rounded-full){border-radius:9999px}.tool-page :deep(.rounded-lg){border-radius:0.5rem}.tool-page :deep(.rounded-md){border-radius:0.375rem}.tool-page :deep(.rounded-xl){border-radius:0.75rem}.tool-page :deep(.scrollbar-hide){scrollbar-width:none}.tool-page :deep(.select-none){user-select:none}.tool-page :deep(.shadow-2xl){box-shadow:0 25px 50px -12px rgb(0 0 0/0.25)}
@media(min-width:640px){.tool-page :deep(.sm\:grid-cols-3){grid-template-columns:repeat(3,minmax(0,1fr))}}.tool-page :deep(.space-y-1>:not([hidden])~:not([hidden])){margin-top:0.25rem}.tool-page :deep(.space-y-1\.5>:not([hidden])~:not([hidden])){margin-top:0.375rem}.tool-page :deep(.space-y-2>:not([hidden])~:not([hidden])){margin-top:0.5rem}.tool-page :deep(.space-y-3>:not([hidden])~:not([hidden])){margin-top:0.75rem}.tool-page :deep(.sticky){position:sticky}.tool-page :deep(.text-2xl){font-size:1.5rem;line-height:2rem}.tool-page :deep(.text-3xl){font-size:1.875rem;line-height:2.25rem}.tool-page :deep(.text-\[10px\]){font-size:10px}.tool-page :deep(.text-\[11px\]){font-size:11px}.tool-page :deep(.text-\[9px\]){font-size:9px}.tool-page :deep(.text-amber-600){color:#d97706}.tool-page :deep(.text-base){font-size:1rem;line-height:1.5rem}.tool-page :deep(.text-blue-500){color:#3b82f6}.tool-page :deep(.text-blue-600){color:#2563eb}.tool-page :deep(.text-center){text-align:center}.tool-page :deep(.text-cyan-600){color:#0891b2}.tool-page :deep(.text-gray-600){color:#4b5563}.tool-page :deep(.text-green-500){color:#22c55e}.tool-page :deep(.text-green-600){color:#16a34a}.tool-page :deep(.text-indigo-500){color:#6366f1}.tool-page :deep(.text-lg){font-size:1.125rem;line-height:1.75rem}.tool-page :deep(.text-neutral){color:#E5E7EB}.tool-page :deep(.text-orange-500){color:#f97316}.tool-page :deep(.text-orange-600){color:#ea580c}.tool-page :deep(.text-primary){color:#4263EB}.tool-page :deep(.text-purple-500){color:#a855f7}.tool-page :deep(.text-purple-600){color:#9333ea}.tool-page :deep(.text-red-400){color:#f87171}.tool-page :deep(.text-red-500){color:#ef4444}.tool-page :deep(.text-red-600){color:#dc2626}.tool-page :deep(.text-right){text-align:right}.tool-page :deep(.text-sm){font-size:0.875rem;line-height:1.25rem}.tool-page :deep(.text-textPrimary){color:#374151}.tool-page :deep(.text-textSecondary){color:#6B7280}.tool-page :deep(.text-white){color:#ffffff}.tool-page :deep(.text-xl){font-size:1.25rem;line-height:1.75rem}.tool-page :deep(.text-xs){font-size:0.75rem;line-height:1rem}.tool-page :deep(.text-yellow-600){color:#ca8a04}.tool-page :deep(.to-primary\/5){--tw-to:rgb(66 99 235/0.05)}.tool-page :deep(.top-0){top:0px}.tool-page :deep(.top-3){top:0.75rem}.tool-page :deep(.top-4){top:1rem}.tool-page :deep(.transition){transition-property:color,background-color,border-color,opacity,box-shadow,transform;transition-duration:150ms;transition-timing-function:cubic-bezier(.4,0,.2,1)}.tool-page :deep(.transition-all){transition-property:all;transition-duration:150ms;transition-timing-function:cubic-bezier(.4,0,.2,1)}.tool-page :deep(.transition-colors){transition-property:color,background-color,border-color;transition-duration:150ms;transition-timing-function:cubic-bezier(.4,0,.2,1)}.tool-page :deep(.truncate){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tool-page :deep(.w-1){width:0.25rem}.tool-page :deep(.w-10){width:2.5rem}.tool-page :deep(.w-12){width:3rem}.tool-page :deep(.w-14){width:3.5rem}.tool-page :deep(.w-16){width:4rem}.tool-page :deep(.w-20){width:5rem}.tool-page :deep(.w-24){width:6rem}.tool-page :deep(.w-28){width:7rem}.tool-page :deep(.w-4){width:1rem}.tool-page :deep(.w-6){width:1.5rem}.tool-page :deep(.w-8){width:2rem}.tool-page :deep(.w-9){width:2.25rem}.tool-page :deep(.w-full){width:100%}.tool-page :deep(.whitespace-nowrap){white-space:nowrap}.tool-page :deep(.whitespace-pre-wrap){white-space:pre-wrap}.tool-page :deep(.z-20){z-index:20}.tool-page :deep(.z-50){z-index:50}.tool-page :deep(.z-\[100\]){z-index:100}.tool-page :deep(.z-\[70\]){z-index:70}.tool-page :deep(.z-\[90\]){z-index:90}
@media(min-width:640px){.tool-page :deep(.container){max-width:640px}}@media(min-width:768px){.tool-page :deep(.container){max-width:768px}}@media(min-width:1024px){.tool-page :deep(.container){max-width:1024px}}@media(min-width:1280px){.tool-page :deep(.container){max-width:1280px}}.tool-page :deep(.fa),.tool-page :deep(.fas),.tool-page :deep(.far),.tool-page :deep(.fab),.tool-page :deep(.fa-solid),.tool-page :deep(.fa-regular),.tool-page :deep(.fa-brands){display:inline-block;font-style:normal;font-variant:normal;line-height:1;text-rendering:auto;-webkit-font-smoothing:antialiased}.tool-page :deep(.fa-spin){animation:tw-spin 1s linear infinite}
@keyframes tw-spin{to{transform:rotate(360deg)}}
@keyframes tw-pulse{50%{opacity:.5}}
@keyframes tw-bounce{0%,100%{transform:translateY(-25%);animation-timing-function:cubic-bezier(.8,0,1,1)}50%{transform:none;animation-timing-function:cubic-bezier(0,0,.2,1)}}
@keyframes tw-ping{75%,100%{transform:scale(2);opacity:0}}@keyframes tw-fade{from{opacity:0}to{opacity:1}}@keyframes tw-slide-up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}.tool-page :deep(.fa-arrow-down::before){content:"↓"}.tool-page :deep(.fa-arrow-up::before){content:"↑"}.tool-page :deep(.fa-ban::before){content:"🚫"}.tool-page :deep(.fa-bolt::before){content:"⚡"}.tool-page :deep(.fa-book::before){content:"📖"}.tool-page :deep(.fa-bullhorn::before){content:"📣"}.tool-page :deep(.fa-calendar::before){content:"📅"}.tool-page :deep(.fa-check::before){content:"✓"}.tool-page :deep(.fa-check-circle::before){content:"✓"}.tool-page :deep(.fa-chevron-down::before){content:"⌄"}.tool-page :deep(.fa-clock-o::before){content:"🕐"}.tool-page :deep(.fa-comments-o::before){content:"💬"}.tool-page :deep(.fa-copy::before){content:"⧉"}.tool-page :deep(.fa-cube::before){content:"⬢"}.tool-page :deep(.fa-cubes::before){content:"⬢"}.tool-page :deep(.fa-desktop::before){content:"🖥"}.tool-page :deep(.fa-download::before){content:"⬇"}.tool-page :deep(.fa-exclamation-circle::before){content:"⚠"}.tool-page :deep(.fa-exclamation-triangle::before){content:"⚠"}.tool-page :deep(.fa-external-link::before){content:"↗"}.tool-page :deep(.fa-fire::before){content:"🔥"}.tool-page :deep(.fa-flask::before){content:"⚗"}.tool-page :deep(.fa-gamepad::before){content:"🎮"}.tool-page :deep(.fa-gift::before){content:"🎁"}.tool-page :deep(.fa-heart::before){content:"♥"}.tool-page :deep(.fa-industry::before){content:"🏭"}.tool-page :deep(.fa-info-circle::before){content:"ⓘ"}.tool-page :deep(.fa-key::before){content:"🔑"}.tool-page :deep(.fa-link::before){content:"🔗"}.tool-page :deep(.fa-list::before){content:"☰"}.tool-page :deep(.fa-magic::before){content:"✨"}.tool-page :deep(.fa-map::before){content:"🗺"}.tool-page :deep(.fa-map-marker::before){content:"📍"}.tool-page :deep(.fa-moon-o::before){content:"🌙"}.tool-page :deep(.fa-music::before){content:"♪"}.tool-page :deep(.fa-newspaper-o::before){content:"📰"}.tool-page :deep(.fa-pause::before){content:"⏸"}.tool-page :deep(.fa-paw::before){content:"🐾"}.tool-page :deep(.fa-play::before){content:"▶"}.tool-page :deep(.fa-refresh::before){content:"↻"}.tool-page :deep(.fa-search::before){content:"🔍"}.tool-page :deep(.fa-shield::before){content:"🛡"}.tool-page :deep(.fa-spinner::before){content:"◌"}.tool-page :deep(.fa-star::before){content:"★"}.tool-page :deep(.fa-steam::before){content:"🎮"}.tool-page :deep(.fa-sun-o::before){content:"☀"}.tool-page :deep(.fa-tag::before){content:"🏷"}.tool-page :deep(.fa-thumbs-down::before){content:"👎"}.tool-page :deep(.fa-thumbs-up::before){content:"👍"}.tool-page :deep(.fa-times::before){content:"✕"}.tool-page :deep(.fa-times-circle::before){content:"✕"}.tool-page :deep(.fa-trophy::before){content:"🏆"}.tool-page :deep(.fa-users::before){content:"👥"}.tool-page :deep(.fa-wrench::before){content:"🔧"}.tool-page :deep(/* 第五批三端适配+体验统一（独立段可回滚） */
.tool-page){overflow-x:clip}.tool-page{min-height:100vh;min-height:100dvh;padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px);padding-bottom:env(safe-area-inset-bottom,0px)}.tool-page :deep(button),.tool-page :deep(a),.tool-page :deep([role="button"]),.tool-page :deep(input),.tool-page :deep(select),.tool-page :deep(textarea){touch-action:manipulation}.tool-page :deep(button),.tool-page :deep([role="button"]){min-height:40px}.tool-page :deep(input),.tool-page :deep(select),.tool-page :deep(textarea){font-size:max(16px,1em)}.tool-page :deep(img),.tool-page :deep(video),.tool-page :deep(canvas){max-width:100%}
@media (max-width:640px){.tool-page{font-size:14px}.tool-page :deep(h1){font-size:clamp(18px,5.5vw,22px)!important;line-height:1.3}.tool-page :deep(h2){font-size:clamp(16px,4.8vw,19px)!important}.tool-page :deep(button),.tool-page :deep([role="button"]){min-height:44px}.tool-page :deep(.container),.tool-page :deep(.wrap),.tool-page :deep(.wrapper),.tool-page :deep(main){max-width:100%!important;padding-left:12px!important;padding-right:12px!important}
}
@media (min-width:641px) and (max-width:1024px){.tool-page :deep(.container),.tool-page :deep(.wrap),.tool-page :deep(.wrapper),.tool-page :deep(main){max-width:min(920px,96vw)!important;margin-left:auto!important;margin-right:auto!important}
}
@media (min-width:1025px){.tool-page :deep(.container),.tool-page :deep(.wrap),.tool-page :deep(.wrapper),.tool-page :deep(main){max-width:min(1080px,94vw)!important;margin-left:auto!important;margin-right:auto!important}.tool-page :deep(button:hover){filter:brightness(1.04)}
}
@media (prefers-reduced-motion:reduce){.tool-page :deep(*){transition:none!important;animation-duration:.01ms!important}}.tool-page{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif!important;font-size:13px;line-height:1.5}.tool-page :deep(button),.tool-page :deep(input),.tool-page :deep(select),.tool-page :deep(textarea){font-family:inherit}
@media (min-width:1025px){.tool-page{font-size:13px}}.tool-page :deep(.xjdh-title-row){display:grid;grid-template-columns:1fr auto 1fr;align-items:center;width:100%;box-sizing:border-box;margin:0 0 2px;padding-top:0}.tool-page :deep(.xjdh-title-left){justify-self:start;min-width:0}.tool-page :deep(.xjdh-title-mid){justify-self:center;text-align:center;min-width:0;max-width:62vw}.tool-page :deep(.xjdh-title-mid h1){margin:0!important;text-align:center}.tool-page :deep(.xjdh-back-btn){white-space:nowrap}
@media(max-width:480px){.tool-page :deep(.xjdh-title-mid){max-width:56vw}}.tool-page :deep(/* 顶部留白统一收紧：安全区只在body计一次 */.tool-page){padding-top:calc(4px + min(env(safe-area-inset-top),24px))!important}.tool-page :deep(.xjdh-title-row){margin-top:0!important;margin-bottom:2px!important;padding-top:0!important}.tool-page :deep(.top),.tool-page :deep(.toprow),.tool-page :deep(.trow){margin-top:0!important;margin-bottom:2px!important}.tool-page :deep(.sub),.tool-page :deep(.subtitle),.tool-page :deep(.xjdh-subtitle),.tool-page :deep(.hot-sub){margin-top:0!important;margin-bottom:8px!important}.tool-page :deep(h1){margin-top:0!important}.tool-page :deep(.container){padding-top:4px!important;padding-bottom:4px!important}

html.dark .tool-page :deep(.bg-white),html.dark .tool-page :deep(.bg-white\/90){background-color:#242528}
html.dark .tool-page :deep(.game-tab-btn),html.dark .tool-page :deep(.sub-tab-btn){background-color:#242528;color:#e5e7eb}

</style>
