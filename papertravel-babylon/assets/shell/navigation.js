// Shared disclosure navigation. One link tree serves desktop and the modal mobile drawer.
import {mountWorkspaceLayout} from './workspace-layout.js';
const header=document.querySelector('header.unified-header');
if(header){
 const desktop=header.querySelector('.site-navigation'),nav=desktop.querySelector('nav');
 const toggle=header.querySelector('.site-menu-toggle'),drawer=document.getElementById('site-drawer');
 const mobile=matchMedia('(max-width:767px)'),groups=[...nav.querySelectorAll('.nav-group')];
 const closeGroups=()=>groups.forEach(g=>g.open=false);
 const closeDrawer=()=>{if(drawer.open)drawer.close();};
 drawer.addEventListener('close',()=>{desktop.append(nav);toggle.setAttribute('aria-expanded','false');document.body.classList.remove('site-drawer-open');closeGroups();if(mobile.matches)toggle.focus();});
 toggle.addEventListener('click',()=>{if(drawer.open){closeDrawer();return;}closeGroups();drawer.querySelector('.drawer-body').append(nav);groups.forEach(g=>g.open=true);drawer.showModal();document.body.classList.add('site-drawer-open');toggle.setAttribute('aria-expanded','true');drawer.querySelector('.drawer-close').focus();});
 drawer.querySelector('.drawer-close').addEventListener('click',closeDrawer);
 drawer.addEventListener('click',e=>{if(e.target===drawer){const r=drawer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDrawer();}});
 groups.forEach(group=>group.querySelector('summary').addEventListener('click',e=>{if(mobile.matches){e.preventDefault();return;}groups.forEach(other=>{if(other!==group)other.open=false;});}));
 document.addEventListener('click',e=>{if(!header.contains(e.target)&&!drawer.contains(e.target))closeGroups();if(e.target.closest('.nav-entry a')){closeDrawer();if(!mobile.matches)closeGroups();}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawer.open){e.preventDefault();closeDrawer();return;}if(e.key==='Escape'){const open=groups.find(g=>g.open);if(open){closeGroups();open.querySelector('summary').focus();e.preventDefault();}}});
 mobile.addEventListener('change',()=>{closeDrawer();closeGroups();});
 window.addEventListener('pagehide',closeDrawer);
 window.addEventListener('pageshow',()=>{closeDrawer();closeGroups();});
}
// 拟并入主站共用导航脚本：图标动画播放器（静态图标与动画分离）。
// 悬停或聚焦有动画的图标时，在同一位置临时换成动画文件，播完恢复静态图标。
// 新增动画：在 ANIMS 加一行，并放入 /assets/icons/anim/<名称>.svg；静态图标不动。
(() => {
	const feiyueMenu = '.nav-entry:has(>a[data-nav=companion])';
	const feiyueTitle = 'body[data-shell-page=companion] main.companion-page h1';
	const journalMenu = '.nav-entry:has(>a[data-nav=feiyue-memory])';
	const journalTitle = 'body[data-shell-page=feiyue-memory] #cover-title';
	const journal = ['feiyue-journal-sweep', 1300];
	const moon = ['feiyue', 1500];
	const ANIMS = [
		['.nav-entry:has(>a[data-nav=resources])', 'fishbone', 2500],
		['#home .portal.resources-portal', 'fishbone', 2500],
		['body[data-shell-page=resources] main h1', 'fishbone', 2500],
		[feiyueMenu, ...moon],
		['#home .portal.companion-portal[href="/companion/tasks"]', ...moon],
		[journalMenu, ...journal],
		['#home .portal[href="/companion/memory/"]', ...journal],
		[journalTitle, ...journal],
		[feiyueTitle, ...moon],
	];
	const cache = {}, busy = new WeakSet(); let seq = 0;
	const load = (name) => cache[name] ||= fetch(`/assets/icons/anim/${name}.svg`).then((r) => r.ok ? r.text() : Promise.reject(r.status)).catch(() => { delete cache[name]; return null; });
	async function play(host, name, ms) {
		if (busy.has(host)) return;
		busy.add(host);
		const svg = await load(name);
		if (!svg) { busy.delete(host); return; }
		// 每次播放生成新地址：同一地址的动画图片浏览器不会重播
		host.style.setProperty('--ico-play', `url("data:image/svg+xml,${encodeURIComponent(svg + '<!--' + (++seq) + '-->')}")`);
		host.setAttribute('data-ico-playing', '');
		setTimeout(() => { host.removeAttribute('data-ico-playing'); host.style.removeProperty('--ico-play'); busy.delete(host); }, ms);
	}
	function trigger(e) {
		for (const [sel, name, ms] of ANIMS) {
			const host = e.target.closest?.(sel);
			if (host && !(e.relatedTarget && host.contains(e.relatedTarget))) { play(host, name, ms); return; }
		}
	}
	document.addEventListener('mouseover', trigger);
	document.addEventListener('focusin', trigger);
	document.addEventListener('toggle', (event) => {
		if (!event.target.matches?.('.nav-group[open]')) return;
		const entry = event.target.querySelector(journalMenu) || event.target.querySelector(feiyueMenu);
		if (entry) void play(entry, ...(entry.matches(journalMenu) ? journal : moon));
	}, true);
	const title = document.querySelector(feiyueTitle);
	if (title) void play(title, ...moon);
	const journalHeading = document.querySelector(journalTitle);
	if (journalHeading) void play(journalHeading, ...journal);
})();
mountWorkspaceLayout();
