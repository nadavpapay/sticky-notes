import * as e from "react";
import { createContext as t, useCallback as n, useContext as r, useEffect as i, useLayoutEffect as a, useMemo as o, useReducer as s, useRef as c, useState as l } from "react";
import { createPortal as u, flushSync as d } from "react-dom";
import { Archive as f, ArchiveRestore as p, Ban as m, Check as h, ChevronDown as g, ChevronsDownUp as _, ChevronsUpDown as v, Clock as y, Copy as b, GripVertical as x, Keyboard as S, ListChecks as ee, MoreVertical as te, Palette as C, Pin as w, PinOff as T, Plus as E, RotateCcw as D, Star as O, StickyNote as ne, Tag as k, Trash2 as A, Type as j, X as M } from "lucide-react";
import { cva as N } from "class-variance-authority";
import { clsx as re } from "clsx";
import { twMerge as ie } from "tailwind-merge";
import { Checkbox as P, DropdownMenu as F, HoverCard as I, Popover as L, Slot as ae, Tooltip as R } from "radix-ui";
import { Fragment as z, jsx as B, jsxs as V } from "react/jsx-runtime";
// src/lib/cn.ts
function H(...e) {
	return ie(re(e));
}
// src/ui/button.tsx
var oe = N("group/button inline-flex shrink-0 items-center justify-center rounded-full border border-transparent bg-clip-padding font-medium whitespace-nowrap outline-none select-none [transition:translate_var(--dur-tap),box-shadow_var(--dur-tap),background-color_var(--dur-tap),border-color_var(--dur-tap),color_var(--dur-tap),opacity_var(--dur-tap)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground/40 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", {
	variants: {
		variant: {
			brand: "border-primary bg-[image:var(--brand-fill)] text-primary-foreground shadow-[var(--lift-brand),var(--highlight-inset)] hover:-translate-y-px hover:shadow-[var(--lift-brand-up),var(--highlight-inset)] active:translate-y-0 active:bg-[image:none] active:bg-[var(--primary-pressed)] active:shadow-[var(--lift-brand),var(--highlight-inset)]",
			neutral: "border-border bg-secondary text-secondary-foreground shadow-[var(--lift-neutral),var(--highlight-inset)] hover:-translate-y-px hover:border-border-strong hover:shadow-[var(--lift-neutral-up),var(--highlight-inset)] active:translate-y-0 active:bg-muted active:shadow-[var(--lift-neutral),var(--highlight-inset)]",
			outline: "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted",
			ghost: "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
			destructive: "bg-destructive/10 text-destructive hover:bg-destructive/20",
			link: "text-primary underline-offset-4 hover:underline"
		},
		size: {
			xs: "h-6 gap-1 px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3",
			sm: "h-7 gap-1.5 px-3 text-[13px] [&_svg:not([class*='size-'])]:size-3.5",
			default: "h-8 gap-1.5 px-3.5 text-sm [&_svg:not([class*='size-'])]:size-4",
			lg: "h-9 gap-2 px-4 text-sm [&_svg:not([class*='size-'])]:size-4",
			pill: "h-12 gap-3 px-6 text-base [&_svg:not([class*='size-'])]:size-4",
			"icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
			"icon-sm": "size-7 [&_svg:not([class*='size-'])]:size-3.5",
			icon: "size-8 [&_svg:not([class*='size-'])]:size-4",
			"icon-lg": "size-9 [&_svg:not([class*='size-'])]:size-4"
		}
	},
	defaultVariants: {
		variant: "brand",
		size: "default"
	}
});
function U({ className: e, variant: t = "brand", size: n = "default", asChild: r = !1, ...i }) {
	let a = r ? ae.Root : "button";
	return /* @__PURE__ */ B(a, {
		"data-slot": "button",
		"data-variant": t,
		"data-size": n,
		className: H(oe({
			variant: t,
			size: n,
			className: e
		})),
		...i
	});
}
// src/lib/portal.ts
var W = t(null);
function G() {
	return r(W) ?? (typeof document > "u" ? void 0 : document.body);
}
// src/ui/toast.tsx
function se({ text: e, action: t, onAction: n, onClose: r }) {
	let a = G(), o = c(void 0), s = c(r);
	s.current = r;
	let l = () => {
		clearTimeout(o.current), o.current = setTimeout(() => s.current(), 6e3);
	};
	return i(() => (l(), () => clearTimeout(o.current)), [e]), u(/* @__PURE__ */ V("div", {
		role: "status",
		onMouseEnter: () => clearTimeout(o.current),
		onMouseLeave: l,
		className: "sn-anim-rise fixed bottom-6 left-6 z-50 flex items-center gap-2 rounded-md bg-foreground py-2 pr-2 pl-4 text-sm text-background shadow-[var(--shadow-lifted)] max-sm:right-4 max-sm:left-4",
		children: [
			/* @__PURE__ */ B("span", {
				className: "min-w-0 flex-1 pr-2",
				children: e
			}),
			t && /* @__PURE__ */ B("button", {
				onClick: n,
				className: "rounded-sm px-2 py-1 font-semibold text-primary outline-none transition-colors duration-(--dur-tap) hover:bg-background/10 focus-visible:ring-3 focus-visible:ring-ring/50",
				children: t
			}),
			/* @__PURE__ */ B(U, {
				variant: "ghost",
				size: "icon-xs",
				"aria-label": "Dismiss",
				onClick: r,
				className: "text-background/60 hover:bg-background/10 hover:text-background",
				children: /* @__PURE__ */ B(M, {})
			})
		]
	}), a ?? document.body);
}
// src/ui/tooltip.tsx
var ce = ({ children: e }) => /* @__PURE__ */ B(R.Provider, {
	delayDuration: 500,
	skipDelayDuration: 300,
	children: e
});
function K({ label: t, keys: n, side: r = "bottom", children: i }) {
	let a = G(), [o, s] = e.useState(!1), c = e.useRef(null);
	return /* @__PURE__ */ V(R.Root, {
		open: o,
		onOpenChange: (e) => {
			let t = c.current;
			(!e || !t || t.getAttribute("aria-expanded") !== "true" && t.matches(":hover")) && s(e);
		},
		children: [/* @__PURE__ */ B(R.Trigger, {
			asChild: !0,
			ref: c,
			children: i
		}), /* @__PURE__ */ B(R.Portal, {
			container: a,
			children: /* @__PURE__ */ V(R.Content, {
				side: r,
				sideOffset: 6,
				className: "sn-anim-fade z-[60] flex items-center gap-2 rounded-sm bg-foreground px-2 py-1 text-xs font-medium text-background select-none",
				children: [t, n && /* @__PURE__ */ B("kbd", {
					className: "font-sans text-background/60",
					children: n
				})]
			})
		})]
	});
}
// src/lib/fly.ts
function le(e, t, n = "sn-anim-take", r = null) {
	if (!t || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
	let i = e.getBoundingClientRect(), a = t.getBoundingClientRect(), o = e.cloneNode(!0);
	Object.assign(o.style, {
		position: "fixed",
		left: `${i.left}px`,
		top: `${i.top}px`,
		width: `${i.width}px`,
		height: `${i.height}px`,
		margin: "0",
		zIndex: "60",
		pointerEvents: "none",
		transformOrigin: "0 0"
	}), (r ?? document.body).appendChild(o);
	let s = a.left + a.width / 2 - i.left, c = a.top + a.height / 2 - i.top;
	o.animate([
		{
			transform: "translate(0, 0) scale(1)",
			opacity: 1
		},
		{
			transform: `translate(${s * .6}px, ${c * .45}px) scale(0.35)`,
			opacity: .85,
			offset: .55
		},
		{
			transform: `translate(${s}px, ${c}px) scale(0.04)`,
			opacity: 0
		}
	], {
		duration: 640,
		easing: "cubic-bezier(0.45, 0, 0.2, 1)"
	}).finished.then(() => {
		o.remove(), t.classList.remove(n), t.offsetWidth, t.classList.add(n), t.addEventListener("animationend", () => t.classList.remove(n), { once: !0 });
	});
}
// src/lib/uid.ts
var q = () => Math.random().toString(36).slice(2, 9);
// src/outline.ts
function ue(e) {
	let t = new Map(e.map((e) => [e.id, e])), n = !1, r = e.map((e) => {
		if (!e.parent) return e;
		let r = t.get(e.parent);
		r?.parent && (r = t.get(r.parent));
		let i = r && r.id !== e.id && !r.parent ? r.id : void 0;
		if (i === e.parent) return e;
		n = !0;
		let { parent: a, ...o } = e;
		return i ? {
			...o,
			parent: i
		} : o;
	});
	return n ? r : e;
}
function J(e, t) {
	let n = e.filter((e) => e.done === t), r = new Set(n.map((e) => e.id)), i = [];
	for (let e of n) if (!(e.parent && r.has(e.parent))) {
		i.push({
			item: e,
			sub: !1
		});
		for (let t of n) t.parent === e.id && i.push({
			item: t,
			sub: !0
		});
	}
	return i;
}
var Y = (e, t) => e.filter((e) => e.parent === t);
function de(e, t) {
	return [t, ...Y(e, t).filter((e) => !e.done).map((e) => e.id)];
}
function fe(e, t) {
	let n = e.find((e) => e.id === t);
	if (!n) return e;
	let r = /* @__PURE__ */ new Set([t, ...n.parent ? [n.parent] : Y(e, t).map((e) => e.id)]);
	return e.map((e) => r.has(e.id) ? {
		...e,
		done: !1,
		doneAt: void 0
	} : e);
}
function pe(e, t) {
	let n, r = t.map(({ item: e, sub: t }, r) => {
		let { parent: i, ...a } = e;
		return !t || r === 0 || !n ? (n = e.id, a) : {
			...a,
			parent: n
		};
	}), i = 0;
	return ue(e.map((e) => e.done ? e : r[i++]));
}
function me(e, t) {
	let n = t;
	for (; e[n + 1]?.sub;) n++;
	return n;
}
function he(e, t) {
	let n = J(e, !1), r = n.findIndex((e) => e.item.id === t);
	if (r < 1 || n[r].sub) return null;
	let i = me(n, r);
	for (let e = r; e <= i; e++) n[e] = {
		...n[e],
		sub: !0
	};
	return pe(e, n);
}
function X(e, t) {
	let n = J(e, !1), r = n.findIndex((e) => e.item.id === t);
	return r < 0 || !n[r].sub ? null : (n[r] = {
		...n[r],
		sub: !1
	}, pe(e, n));
}
function ge(e, t, n, r, i = !1) {
	let a = J(e, !1), o = a.findIndex((e) => e.item.id === t), s = a.findIndex((e) => e.item.id === n);
	if (o < 0 || s < 0) return e;
	let c = !a[o].sub && !i, l = a.splice(o, c ? me(a, o) - o + 1 : 1), u = l.length > 1, d = a.findIndex((e) => e.item.id === n);
	if (d < 0 ? d = Math.min(o, a.length) : s > o && (d += 1), u && a[d]?.sub) for (; a[d]?.sub;) d++;
	let f = l[0].sub;
	if (r === "in" && !u && (f = !0), (r === "out" || r === "head") && (f = !1), d === 0 && (f = !1), !f && a[d]?.sub && !u && r !== "head") {
		if (r === "out") for (; a[d]?.sub;) d++;
		else f = !0;
	}
	return l[0] = {
		...l[0],
		sub: f
	}, a.splice(d, 0, ...l), pe(e, a);
}
function _e(e, t, n) {
	return ue(e.filter((e) => e.id !== t).map((e) => {
		if (e.parent !== t) return e;
		let { parent: r, ...i } = e;
		return n ? {
			...i,
			parent: n
		} : i;
	}));
}
var ve = (e, t) => e.length === t.length && e.every((e, n) => e.id === t[n].id && e.parent === t[n].parent && e.done === t[n].done && e.text === t[n].text && !!e.star == !!t[n].star && !!e.working == !!t[n].working);
// src/Checklist.tsx
function ye(e) {
	e && (e.style.height = "0px", e.style.height = `${e.scrollHeight}px`);
}
var be = 24;
function xe(e) {
	let [t, n] = l({}), r = c(e);
	r.current = e;
	let i = c(/* @__PURE__ */ new Set());
	return [t, (e) => {
		let t = e.filter((e) => !i.current.has(e));
		if (!t.length) return;
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) return r.current(t);
		let a = (e) => (n) => ({
			...n,
			...Object.fromEntries(t.map((t) => [t, e]))
		});
		t.forEach((e) => i.current.add(e)), n(a("strike")), setTimeout(() => n(a("fold")), 260), setTimeout(() => {
			t.forEach((e) => i.current.delete(e)), n((e) => Object.fromEntries(Object.entries(e).filter(([e]) => !t.includes(e)))), r.current(t);
		}, 460);
	}];
}
function Se({ settled: e, className: t, ...n }) {
	return /* @__PURE__ */ B(P.Root, {
		"data-settled": e || void 0,
		className: H("sn-tick", t),
		...n,
		children: /* @__PURE__ */ B("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: 3,
			strokeLinecap: "round",
			strokeLinejoin: "round",
			"aria-hidden": !0,
			children: /* @__PURE__ */ B("path", { d: "M20 6 9 17l-5-5" })
		})
	});
}
function Z({ children: e, className: t }) {
	return /* @__PURE__ */ B("span", {
		className: H("grid w-[18px] shrink-0 place-items-center", t),
		children: e
	});
}
function Ce(e) {
	let [t, n] = l(0), r = c(e);
	return i(() => {
		e > r.current && n((e) => e + 1), r.current = e;
	}, [e]), t;
}
function we({ items: e, readOnly: t, onChange: n, autoFocus: r, caret: o }) {
	let s = c(/* @__PURE__ */ new Map()), [u, d] = l(o && !t ? o : null), [f, p] = l(!0), m = c(e);
	m.current = e;
	let h = c(n);
	h.current = n;
	let _ = c([]), v = c([]), b = (e, t) => {
		let r = _.current[_.current.length - 1];
		t && r?.run === t || (_.current = [..._.current.slice(-99), {
			items: m.current,
			run: t
		}]), v.current = [], n(ue(e));
	}, [S, ee] = xe((t) => b(e.map((e) => t.includes(e.id) ? {
		...e,
		done: !0,
		doneAt: Date.now(),
		working: void 0
	} : e))), [te, C] = l([]), w = (t) => {
		if (!t.done) return ee(de(e, t.id));
		let n = fe(e, t.id), r = n.filter((t, n) => !t.done && e[n].done).map((e) => e.id);
		b(n), C(r), setTimeout(() => C((e) => e === r ? [] : e), 400);
	}, [T, D] = l(null), ne = (e) => {
		let t = !e.star;
		L(e.id, { star: t || void 0 }), t && D((t) => ({
			id: e.id,
			n: (t?.n ?? 0) + 1
		}));
	}, [k, A] = l(null), j = c(null), N = c(null), re = J(e, !1), ie = J(e, !0), P = re.map((e) => e.item), F = ie.map((e) => e.item), I = Ce(F.length);
	a(() => {
		if (!u) return;
		let e = u.id === "" ? N.current : s.current.get(u.id);
		if (e) {
			e.focus();
			let t = Math.min(u.at, e.value.length);
			e.setSelectionRange(t, t);
		}
		d(null);
	}, [u]), a(() => {
		r && !P.length && N.current?.focus();
	}, []);
	let L = (t, n, r) => b(e.map((e) => e.id === t ? {
		...e,
		...n
	} : e), r), ae = c(null);
	i(() => {
		if (t) return;
		let e = (e) => {
			let t, n;
			if (e) {
				let e = _.current.pop();
				if (!e) return;
				({items: t, run: n} = e), v.current.push(m.current);
			} else {
				let e = v.current.pop();
				if (!e) return;
				t = e, _.current.push({ items: m.current });
			}
			let r = new Set(m.current.filter((e) => !e.done).map((e) => e.id)), i = t.filter((e) => !e.done && !r.has(e.id)).map((e) => e.id);
			h.current(t), i.length && (C(i), setTimeout(() => C((e) => e === i ? [] : e), 400)), n?.startsWith("type:") && d({
				id: n.slice(5),
				at: 1e400
			});
		}, n = (t) => {
			if (!(t.metaKey || t.ctrlKey) || t.altKey || t.key.toLowerCase() !== "z") return;
			let n = document.activeElement;
			n instanceof HTMLElement && n.matches("input, textarea, [contenteditable]") && !ae.current?.contains(n) || (t.preventDefault(), e(!t.shiftKey));
		};
		return document.addEventListener("keydown", n), () => document.removeEventListener("keydown", n);
	}, [t]);
	function R(t, n) {
		let r = e.findIndex((e) => e.id === t), i = e.slice();
		return i.splice(r + 1, 0, ...n), i;
	}
	function z(t, n) {
		let r = t.currentTarget, i = n.done ? F : P, a = i.findIndex((e) => e.id === n.id), o = !!n.parent;
		if (t.key === "Tab" && !t.metaKey && !t.ctrlKey && !t.altKey) {
			if (t.preventDefault(), n.done) return;
			let i = t.shiftKey ? X(e, n.id) : he(e, n.id);
			if (!i) return;
			b(i), d({
				id: n.id,
				at: r.selectionStart
			});
		} else if (t.key === "Enter" && !t.shiftKey && !t.metaKey && !t.ctrlKey) {
			if (t.preventDefault(), o && !r.value && !n.done) {
				let t = X(e, n.id);
				if (t) {
					b(t), d({
						id: n.id,
						at: 0
					});
					return;
				}
			}
			if (r.selectionStart === 0 && r.selectionEnd === 0 && r.value) {
				let t = {
					id: q(),
					text: "",
					done: !1,
					...n.parent && { parent: n.parent }
				}, r = e.slice();
				r.splice(e.findIndex((e) => e.id === n.id), 0, t), b(r), d({
					id: n.id,
					at: 0
				});
				return;
			}
			let i = n.parent ?? (P.some((e) => e.parent === n.id) && !n.done ? n.id : void 0), a = {
				id: q(),
				text: r.value.slice(r.selectionEnd),
				done: !1,
				...i && { parent: i }
			}, s = R(n.id, [a]).map((e) => e.id === n.id ? {
				...e,
				text: r.value.slice(0, r.selectionStart)
			} : e);
			b(s), d({
				id: a.id,
				at: 0
			});
		} else if (t.key === "Backspace" && r.selectionStart === 0 && r.selectionEnd === 0) {
			let r = o && n.text && !n.done ? X(e, n.id) : null;
			if (r) {
				t.preventDefault(), b(r), d({
					id: n.id,
					at: 0
				});
				return;
			}
			let s = i[a - 1];
			if (!s && n.text) return;
			if (t.preventDefault(), s) b(_e(e, n.id, s.id).map((e) => e.id === s.id ? {
				...e,
				text: s.text + n.text
			} : e)), d({
				id: s.id,
				at: s.text.length
			});
			else {
				b(_e(e, n.id));
				let t = i[a + 1];
				d(t ? {
					id: t.id,
					at: 0
				} : {
					id: "",
					at: 0
				});
			}
		} else if (t.key === "ArrowUp" && r.selectionStart === 0 && i[a - 1]) t.preventDefault(), d({
			id: i[a - 1].id,
			at: 1e400
		});
		else if (t.key === "ArrowDown" && r.selectionEnd === r.value.length) {
			let e = i[a + 1];
			if (!e && n.done) return;
			t.preventDefault(), d(e ? {
				id: e.id,
				at: 0
			} : {
				id: "",
				at: 0
			});
		}
	}
	function oe(t, n) {
		let r = t.clipboardData.getData("text/plain").split(/\r?\n/).map((e) => e.replace(/^\s*(?:[-*•]|\[[ xX]?\])\s+/, "")).filter((e) => e.trim());
		if (r.length < 2) return;
		t.preventDefault();
		let i = t.currentTarget, a = i.value.slice(0, i.selectionStart) + r[0], o = r.slice(1).map((e) => ({
			id: q(),
			text: e,
			done: !1,
			...n?.parent && { parent: n.parent }
		}));
		o[o.length - 1].text += i.value.slice(i.selectionEnd), b(n ? R(n.id, o).map((e) => e.id === n.id ? {
			...e,
			text: a
		} : e) : [
			...e,
			{
				id: q(),
				text: a,
				done: !1
			},
			...o
		]), d({
			id: o[o.length - 1].id,
			at: 1e400
		});
	}
	function W(t, n) {
		let r = j.current;
		if (!r) return;
		let i = t.clientX - r.x, a = r.sub ? i > -24 ? "in" : "head" : i > be ? "in" : "out", o = ge(e, r.id, n, a, r.sub);
		ve(o, e) || b(o, r.run);
	}
	let G = ({ item: n, sub: r }) => {
		let i = S[n.id], a = n.working && !n.done && !i;
		return /* @__PURE__ */ B("div", {
			className: "sn-fold",
			"data-gone": i === "fold" || void 0,
			children: /* @__PURE__ */ V("div", {
				onDragOver: (e) => {
					k && !n.done && (e.preventDefault(), e.dataTransfer.dropEffect = "move", W(e, n.id));
				},
				onDrop: (e) => e.preventDefault(),
				className: H("group/item relative flex items-start gap-3 rounded-sm py-1 pr-1 transition-[background-color,opacity,padding] duration-(--dur-tap) focus-within:bg-foreground/[0.03]", r ? "pl-[54px]" : "pl-6", k === n.id && "opacity-50", te.includes(n.id) && "sn-anim-rise"),
				children: [
					!t && !n.done && /* @__PURE__ */ B("button", {
						draggable: !0,
						tabIndex: -1,
						"aria-label": `Move ${n.text || "item"}`,
						onDragStart: (e) => {
							e.dataTransfer.effectAllowed = "move", e.dataTransfer.setData("text/plain", n.text);
							let t = e.currentTarget.parentElement;
							t && e.dataTransfer.setDragImage(t, 16, t.offsetHeight / 2), j.current = {
								id: n.id,
								x: e.clientX,
								sub: r,
								run: `drag:${q()}`
							}, A(n.id);
						},
						onDragEnd: () => {
							j.current = null, A(null);
						},
						className: H("absolute top-1 grid h-6 w-4 cursor-grab place-items-center text-ink-quiet opacity-0 transition-[opacity,left] duration-(--dur-tap) group-hover/item:opacity-100 active:cursor-grabbing", r ? "left-[31px]" : "left-1"),
						children: /* @__PURE__ */ B(x, {
							className: "size-3.5",
							"aria-hidden": !0
						})
					}),
					/* @__PURE__ */ B(Se, {
						checked: n.done || !!i,
						settled: n.done,
						disabled: t,
						"aria-label": n.text || "Item",
						onCheckedChange: () => w(n),
						className: H("mt-1 transition-opacity duration-(--dur-tap)", i && "sn-anim-box-on", a && "opacity-40")
					}),
					/* @__PURE__ */ V("div", {
						className: H("relative min-w-0 flex-1 transition-opacity duration-(--dur-tap)", a && "opacity-40"),
						children: [/* @__PURE__ */ B("textarea", {
							ref: (e) => {
								if (e) return s.current.set(n.id, e), ye(e), () => void s.current.delete(n.id);
							},
							rows: 1,
							value: n.text,
							readOnly: t,
							onChange: (e) => {
								L(n.id, { text: e.target.value.replace(/\n/g, " ") }, `type:${n.id}`), ye(e.target);
							},
							onKeyDown: (e) => z(e, n),
							onPaste: (e) => oe(e, n),
							"aria-label": "List item",
							className: H("block w-full resize-none overflow-hidden bg-transparent text-note leading-note outline-none", n.done && "text-ink-quiet line-through decoration-keyline", i && "text-transparent")
						}), i && /* @__PURE__ */ B("p", {
							className: "pointer-events-none absolute inset-0 text-note leading-note text-ink-quiet",
							"aria-hidden": !0,
							children: /* @__PURE__ */ B(Te, { text: n.text })
						})]
					}),
					!n.done && (t ? n.working && /* @__PURE__ */ B(Z, {
						className: "h-6 w-6 text-ink-quiet",
						children: /* @__PURE__ */ B(y, {
							className: "size-3.5",
							"aria-label": "Working on it"
						})
					}) : /* @__PURE__ */ B(U, {
						variant: "ghost",
						size: "icon-xs",
						tabIndex: -1,
						"aria-pressed": !!n.working,
						"aria-label": n.working ? `${n.text || "Item"}: not working on it` : `Working on ${n.text || "item"}`,
						title: n.working ? "Working on it" : "Mark as working on it",
						onClick: () => L(n.id, { working: !n.working || void 0 }),
						className: H("hover:bg-foreground/5", n.working ? "text-foreground" : "text-ink-quiet opacity-0 group-hover/item:opacity-100 group-focus-within/item:opacity-100"),
						children: /* @__PURE__ */ B(y, {})
					})),
					!n.done && (t ? n.star && /* @__PURE__ */ B(Z, {
						className: "h-6 w-6 text-primary",
						children: /* @__PURE__ */ B(O, {
							className: "size-3.5 fill-current",
							"aria-label": "Goes first"
						})
					}) : /* @__PURE__ */ B(U, {
						variant: "ghost",
						size: "icon-xs",
						tabIndex: -1,
						"aria-pressed": !!n.star,
						"aria-label": n.star ? `Take the star off ${n.text || "item"}` : `Star ${n.text || "item"}: goes first`,
						title: n.star ? "Goes first" : "Star: goes first",
						onClick: () => ne(n),
						className: H("overflow-visible hover:bg-foreground/5", n.star ? "text-primary hover:text-(--primary-pressed)" : "text-ink-quiet opacity-0 group-hover/item:opacity-100 group-focus-within/item:opacity-100"),
						children: /* @__PURE__ */ B("span", {
							className: H("sn-star-fx", n.star && T?.id === n.id && "sn-anim-star"),
							children: /* @__PURE__ */ B(O, { className: H(n.star && "fill-current") })
						}, n.star ? `on-${T?.id === n.id ? T.n : 0}` : "off")
					})),
					!t && /* @__PURE__ */ B(U, {
						variant: "ghost",
						size: "icon-xs",
						tabIndex: -1,
						"aria-label": `Remove ${n.text || "item"}`,
						onClick: () => b(_e(e, n.id)),
						className: "text-ink-quiet opacity-0 group-hover/item:opacity-100 group-focus-within/item:opacity-100 hover:bg-foreground/5",
						children: /* @__PURE__ */ B(M, {})
					})
				]
			})
		}, n.id);
	};
	return /* @__PURE__ */ V("div", {
		ref: ae,
		className: "flex flex-col",
		children: [
			re.map(G),
			!t && /* @__PURE__ */ V("label", {
				className: "flex cursor-text items-start gap-3 py-1 pr-1 pl-6 text-ink-quiet focus-within:text-foreground",
				children: [/* @__PURE__ */ B(Z, {
					className: "h-6",
					children: /* @__PURE__ */ B(E, {
						className: "size-4",
						"aria-hidden": !0
					})
				}), /* @__PURE__ */ B("textarea", {
					ref: N,
					rows: 1,
					value: "",
					onChange: (t) => {
						let n = t.target.value.replace(/\n/g, "");
						if (!n) return;
						let r = {
							id: q(),
							text: n,
							done: !1
						};
						b([...e, r]), d({
							id: r.id,
							at: n.length
						});
					},
					onKeyDown: (e) => {
						e.key === "Enter" && e.preventDefault(), e.key === "ArrowUp" && P.length && (e.preventDefault(), d({
							id: P[P.length - 1].id,
							at: 1e400
						})), e.key === "Backspace" && P.length && (e.preventDefault(), d({
							id: P[P.length - 1].id,
							at: 1e400
						}));
					},
					onPaste: (e) => oe(e, null),
					placeholder: "List item",
					"aria-label": "Add a list item",
					className: "min-w-0 flex-1 resize-none overflow-hidden bg-transparent text-note leading-note outline-none placeholder:text-ink-quiet"
				})]
			}),
			F.length > 0 && /* @__PURE__ */ V("div", {
				className: H("flex flex-col", (P.length > 0 || !t) && "mt-2 border-t border-foreground/10 pt-2"),
				children: [/* @__PURE__ */ V("button", {
					onClick: () => p((e) => !e),
					"aria-expanded": !f,
					className: "flex items-center gap-3 self-start rounded-sm py-1 pr-2 pl-6 text-[13px] text-ink-quiet outline-none transition-colors duration-(--dur-tap) hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
					children: [
						/* @__PURE__ */ B(Z, { children: /* @__PURE__ */ B(g, {
							className: H("size-4 transition-transform duration-(--dur-card)", f && "-rotate-90"),
							"aria-hidden": !0
						}) }),
						/* @__PURE__ */ B("span", {
							className: H(I > 0 && "sn-anim-bump"),
							children: F.length
						}, I),
						" checked"
					]
				}), /* @__PURE__ */ B("div", {
					className: H("grid transition-[grid-template-rows] duration-(--dur-drawer) ease-(--ease-out-soft)", f ? "grid-rows-[0fr]" : "grid-rows-[1fr]"),
					children: /* @__PURE__ */ B("div", {
						className: "min-h-0 overflow-hidden",
						children: ie.map(G)
					})
				})]
			})
		]
	});
}
function Te({ text: e }) {
	let [t, n] = l(!1);
	return i(() => {
		let e = requestAnimationFrame(() => n(!0));
		return () => cancelAnimationFrame(e);
	}, []), /* @__PURE__ */ B("span", {
		className: "sn-strike sn-strike-quiet [box-decoration-break:clone]",
		"data-on": t || void 0,
		children: e
	});
}
function Ee({ items: e, onTick: t, readOnly: n }) {
	let [r, i] = xe(t), a = J(e, !1), o = e.length - a.length, s = a.slice(0, 8), c = Ce(o), l = a.length === 0 && o > 0;
	return /* @__PURE__ */ V("div", {
		className: "-my-1 flex flex-col",
		children: [
			s.map(({ item: t, sub: a }) => {
				let o = r[t.id];
				return /* @__PURE__ */ B("div", {
					className: "sn-fold",
					"data-gone": o === "fold" || void 0,
					children: /* @__PURE__ */ V("div", {
						className: H("flex items-start gap-3 py-1", a && "pl-[30px]"),
						children: [
							/* @__PURE__ */ B(Se, {
								checked: !!o,
								disabled: n,
								"aria-label": `Tick ${t.text}`,
								onClick: (e) => e.stopPropagation(),
								onCheckedChange: () => i(de(e, t.id)),
								className: H("mt-1", o && "sn-anim-box-on", t.working && !o && "opacity-40")
							}),
							/* @__PURE__ */ B("span", {
								"data-caret": `item:${t.id}`,
								className: H("min-w-0 flex-1 cursor-text text-note leading-note break-words", o && "text-ink-quiet", t.working && !o && "opacity-40"),
								children: o ? /* @__PURE__ */ B(Te, { text: t.text }) : t.text
							}),
							t.working && !o && /* @__PURE__ */ B(Z, {
								className: "h-6 text-ink-quiet",
								children: /* @__PURE__ */ B(y, {
									className: "size-3",
									"aria-label": "Working on it"
								})
							}),
							t.star && /* @__PURE__ */ B(Z, {
								className: "h-6 text-primary",
								children: /* @__PURE__ */ B(O, {
									className: "size-3 fill-current",
									"aria-label": "Goes first"
								})
							})
						]
					})
				}, t.id);
			}),
			a.length > s.length && /* @__PURE__ */ B("span", {
				className: "py-1 pl-7 text-note leading-none text-ink-quiet",
				children: "…"
			}),
			o > 0 && /* @__PURE__ */ V("span", {
				className: H("flex items-center gap-3 text-[13px] text-ink-quiet", l ? "py-1" : "pt-2 pb-1"),
				children: [/* @__PURE__ */ B(Z, { children: /* @__PURE__ */ B(h, {
					className: H("size-3.5", l && c > 0 && "sn-anim-check-draw"),
					"aria-hidden": !0
				}, l ? `all-${c}` : "some") }), /* @__PURE__ */ V("span", { children: [
					l && /* @__PURE__ */ B("span", {
						className: "font-medium",
						children: "All done · "
					}),
					/* @__PURE__ */ B("span", {
						className: H(c > 0 && "sn-anim-bump"),
						children: o
					}, c),
					" checked"
				] })]
			})
		]
	});
}
// src/store.ts
var De = [
	"yellow",
	"pink",
	"blue",
	"green",
	"lilac"
];
function Oe(e, t = {}) {
	let n = async (n) => {
		let r = await fetch(e, {
			...t,
			...n,
			headers: {
				"Content-Type": "application/json",
				...t.headers,
				...n.headers
			}
		});
		if (!r.ok) throw Error(`Notes storage answered ${r.status}`);
		return (await r.json()).notes;
	};
	return {
		load: () => n({
			method: "GET",
			cache: "no-store"
		}),
		save: (e) => {
			let t = JSON.stringify({ notes: e });
			return n({
				method: "POST",
				body: t,
				keepalive: t.length < 6e4
			});
		}
	};
}
var ke = 6048e5, Q = (e) => !!e && !e.gone, $ = (e) => !e.title.trim() && !e.body.trim() && !(e.items ?? []).some((e) => e.text.trim());
function Ae(e, t) {
	try {
		return e();
	} catch {
		return t;
	}
}
function je(e) {
	let t = Ae(() => JSON.parse(e ?? "null"), null);
	return !t || typeof t.notes != "object" || !t.notes ? {
		notes: {},
		pending: [],
		sent: []
	} : {
		notes: t.notes,
		pending: t.pending ?? [],
		sent: t.sent ?? []
	};
}
function Me(e, t = {}) {
	let n = Math.max(0, ...Object.values(e).filter(Q).map((e) => e.order)), r = Date.now();
	return {
		id: q() + q(),
		title: "",
		body: "",
		labels: [],
		pinned: !1,
		archived: !1,
		order: n + 1,
		edited: r,
		updated: r,
		...t
	};
}
function Ne(e, t) {
	let n = Date.now(), r = [];
	for (let i of Object.keys(e)) {
		let a = e[i];
		Q(a) && !t.has(i) && (a.trashed && n - a.trashed > ke ? (e[i] = {
			id: i,
			gone: !0,
			updated: n
		}, r.push(i)) : $(a) && n - a.edited > 6e4 && delete e[i]);
	}
	return r;
}
function Pe(e, t) {
	let r = !!e, [a] = l(() => je(Ae(() => localStorage.getItem(t), null))), [o, s] = l(a.notes), [u, d] = l(e ? "shared" : "local"), f = c(o);
	f.current = o;
	let p = c(e);
	p.current = e;
	let m = c(new Set(a.pending)), h = c(new Set(a.sent)), g = c(null), _ = c(void 0), v = n((e) => {
		f.current = e, s(e), Ae(() => localStorage.setItem(t, JSON.stringify({
			notes: e,
			pending: [...m.current],
			sent: [...h.current]
		})), void 0);
	}, [t]), y = n(async () => {
		clearTimeout(_.current);
		let e = p.current;
		if (!e) {
			m.current.clear();
			return;
		}
		let t = [...m.current].map((e) => f.current[e]).filter(Boolean);
		if (t.length) {
			t.forEach((e) => h.current.add(e.id));
			try {
				let n = await e.save(t), r = { ...f.current };
				n.forEach((e, n) => {
					let i = r[e.id];
					i && i.updated === t[n]?.updated && m.current.delete(e.id), i && e.updated > i.updated && e.id !== g.current && (r[e.id] = e);
				}), v(r), d("shared");
			} catch {
				d("failed");
			}
		}
	}, [v]), b = n((e) => {
		e.forEach((e) => m.current.add(e)), clearTimeout(_.current), _.current = setTimeout(() => void y(), 400);
	}, [y]), x = n(async () => {
		let e = p.current;
		if (e) try {
			let t = await e.load(), n = { ...f.current }, r = /* @__PURE__ */ new Set();
			for (let e of t) {
				r.add(e.id), h.current.add(e.id);
				let t = n[e.id];
				t && (m.current.has(e.id) || e.id === g.current) && t.updated >= e.updated || (!t || e.updated > t.updated) && (n[e.id] = e);
			}
			let i = Object.keys(n).filter((e) => !r.has(e) && !h.current.has(e) && Q(n[e]) && !$(n[e])), a = Ne(n, /* @__PURE__ */ new Set([...m.current, ...g.current ? [g.current] : []]));
			v(n), d("shared"), i.length || a.length ? b([...i, ...a]) : y();
		} catch {
			d("failed");
		}
		else {
			let e = { ...f.current };
			(Ne(e, new Set(g.current ? [g.current] : [])).length || Object.keys(e).length !== Object.keys(f.current).length) && v(e);
		}
	}, [
		y,
		v,
		b
	]);
	i(() => {
		if (d(r ? "shared" : "local"), x(), !r) return;
		let e = () => {
			document.visibilityState === "visible" ? x() : y();
		}, t = () => void y(), n = setInterval(() => document.visibilityState === "visible" && void x(), 3e4);
		return document.addEventListener("visibilitychange", e), window.addEventListener("pagehide", t), () => {
			clearInterval(n), document.removeEventListener("visibilitychange", e), window.removeEventListener("pagehide", t), y();
		};
	}, [
		r,
		x,
		y
	]), i(() => {
		let e = (e) => {
			if (e.key !== t || !e.newValue) return;
			let n = je(e.newValue).notes, r = { ...f.current }, i = !1;
			for (let [e, t] of Object.entries(n)) {
				let n = r[e];
				e === g.current && n || (!n || t.updated > n.updated) && (r[e] = t, i = !0);
			}
			i && (f.current = r, s(r));
		};
		return window.addEventListener("storage", e), () => window.removeEventListener("storage", e);
	}, [t]);
	let S = n((e) => {
		let t = Date.now(), n = { ...f.current }, r = [];
		for (let i of e) {
			let e = {
				...i,
				updated: Math.max(t, (f.current[i.id]?.updated ?? 0) + 1)
			};
			n[i.id] = e, Q(e) && $(e) && !h.current.has(i.id) || r.push(i.id);
		}
		v(n), r.length && b(r);
	}, [v, b]);
	return {
		notes: o,
		sync: u,
		put: S,
		update: n((e, t, n = !1) => {
			let r = f.current[e];
			Q(r) && S([{
				...r,
				...t,
				...n ? { edited: Date.now() } : {}
			}]);
		}, [S]),
		remove: n((e) => {
			let t = e.filter((e) => {
				let t = f.current[e];
				return p.current ? !h.current.has(e) && !m.current.has(e) : Q(t) && $(t);
			});
			if (t.length) {
				let e = { ...f.current };
				t.forEach((t) => delete e[t]), v(e);
			}
			S(e.filter((e) => !t.includes(e)).map((e) => ({
				id: e,
				gone: !0,
				updated: 0
			})));
		}, [v, S]),
		open: g,
		all: () => f.current
	};
}
function Fe(e, t, n) {
	let r = e.filter((e) => e.id !== t), i = r[n - 1], a = r[n];
	return i && a ? (i.order + a.order) / 2 : i ? i.order - 1 : a ? a.order + 1 : Date.now();
}
function Ie(e) {
	return e.split(/(https?:\/\/[^\s]+)/g).map((e, t) => ({
		part: e,
		link: t % 2 == 1
	}));
}
function Le(e) {
	let t = new Date(e), n = /* @__PURE__ */ new Date(), r = t.toLocaleTimeString(void 0, {
		hour: "2-digit",
		minute: "2-digit"
	});
	if (t.toDateString() === n.toDateString()) return `Edited ${r}`;
	let i = /* @__PURE__ */ new Date(n.getTime() - 864e5);
	return t.toDateString() === i.toDateString() ? `Edited yesterday, ${r}` : `Edited ${t.toLocaleDateString(void 0, {
		day: "numeric",
		month: "short",
		...t.getFullYear() === n.getFullYear() ? {} : { year: "numeric" }
	})}`;
}
// src/Tools.tsx
var Re = "sn-anim-rise z-50 rounded-md border border-border bg-popover p-1 shadow-[var(--shadow-lifted)]", ze = "flex min-h-8 cursor-pointer items-center gap-3 rounded-sm px-2 py-1 text-sm outline-none data-highlighted:bg-muted", Be = {
	yellow: "Yellow",
	pink: "Pink",
	blue: "Blue",
	green: "Green",
	lilac: "Lilac"
};
function Ve({ note: e, acts: t, className: n }) {
	return /* @__PURE__ */ B(K, {
		label: e.pinned ? "Unpin" : "Pin",
		keys: "F",
		children: /* @__PURE__ */ B(U, {
			variant: "ghost",
			size: "icon-sm",
			"aria-label": e.pinned ? "Unpin note" : "Pin note",
			"aria-pressed": e.pinned,
			onClick: (n) => {
				n.stopPropagation(), t.pin(e.id);
			},
			className: H("text-ink-quiet hover:bg-foreground/5 hover:text-foreground", e.pinned && "text-foreground", n),
			children: e.pinned ? /* @__PURE__ */ B(T, {}) : /* @__PURE__ */ B(w, {})
		})
	});
}
function He({ note: e, acts: t, className: n }) {
	let r = e.collapsed ? "Expand" : "Collapse";
	return /* @__PURE__ */ B(K, {
		label: r,
		children: /* @__PURE__ */ B(U, {
			variant: "ghost",
			size: "icon-sm",
			"aria-label": `${r} note`,
			"aria-expanded": !e.collapsed,
			onClick: (n) => {
				n.stopPropagation(), t.collapse(e.id);
			},
			className: H("text-ink-quiet hover:bg-foreground/5 hover:text-foreground", n),
			children: e.collapsed ? /* @__PURE__ */ B(v, {}) : /* @__PURE__ */ B(_, {})
		})
	});
}
function Ue({ note: e, acts: t, all: n, onOpenChange: r, className: i }) {
	let a = G(), o = c(0), s = (e) => {
		o.current = Math.max(0, o.current + (e ? 1 : -1)), r?.(o.current > 0);
	}, l = (e) => e.stopPropagation(), u = (e) => e.target !== e.currentTarget && e.stopPropagation(), d = "text-ink-quiet hover:bg-foreground/5 hover:text-foreground aria-expanded:bg-foreground/5 aria-expanded:text-foreground";
	return e.trashed ? /* @__PURE__ */ V("div", {
		className: H("flex items-center gap-1", i),
		onClick: u,
		children: [/* @__PURE__ */ B(K, {
			label: "Delete forever",
			children: /* @__PURE__ */ B(U, {
				variant: "ghost",
				size: "icon-sm",
				"aria-label": "Delete forever",
				onClick: () => t.forever(e.id),
				className: d,
				children: /* @__PURE__ */ B(A, {})
			})
		}), /* @__PURE__ */ B(K, {
			label: "Restore",
			children: /* @__PURE__ */ B(U, {
				variant: "ghost",
				size: "icon-sm",
				"aria-label": "Restore",
				onClick: () => t.restore(e.id),
				className: d,
				children: /* @__PURE__ */ B(D, {})
			})
		})]
	}) : /* @__PURE__ */ V("div", {
		className: H("flex items-center gap-1", i),
		onClick: u,
		children: [
			/* @__PURE__ */ V(L.Root, {
				onOpenChange: s,
				children: [/* @__PURE__ */ B(K, {
					label: "Colour",
					children: /* @__PURE__ */ B(L.Trigger, {
						asChild: !0,
						children: /* @__PURE__ */ B(U, {
							variant: "ghost",
							size: "icon-sm",
							"aria-label": "Colour",
							className: d,
							children: /* @__PURE__ */ B(C, {})
						})
					})
				}), /* @__PURE__ */ B(L.Portal, {
					container: a,
					children: /* @__PURE__ */ V(L.Content, {
						side: "bottom",
						align: "start",
						sideOffset: 4,
						className: H(Re, "flex gap-2 p-2"),
						onClick: l,
						children: [/* @__PURE__ */ B(We, {
							label: "No colour",
							on: !e.color,
							onPick: () => t.color(e.id, void 0)
						}), De.map((n) => /* @__PURE__ */ B(We, {
							paper: n,
							label: Be[n],
							on: e.color === n,
							onPick: () => t.color(e.id, n)
						}, n))]
					})
				})]
			}),
			/* @__PURE__ */ B(Ge, {
				note: e,
				all: n,
				acts: t,
				onOpenChange: s,
				className: d
			}),
			/* @__PURE__ */ B(K, {
				label: e.archived ? "Unarchive" : "Archive",
				keys: "E",
				children: /* @__PURE__ */ B(U, {
					variant: "ghost",
					size: "icon-sm",
					"aria-label": e.archived ? "Unarchive" : "Archive",
					onClick: () => t.archive(e.id, !e.archived),
					className: d,
					children: e.archived ? /* @__PURE__ */ B(p, {}) : /* @__PURE__ */ B(f, {})
				})
			}),
			/* @__PURE__ */ V(F.Root, {
				onOpenChange: s,
				children: [/* @__PURE__ */ B(K, {
					label: "More",
					children: /* @__PURE__ */ B(F.Trigger, {
						asChild: !0,
						children: /* @__PURE__ */ B(U, {
							variant: "ghost",
							size: "icon-sm",
							"aria-label": "More",
							className: d,
							children: /* @__PURE__ */ B(te, {})
						})
					})
				}), /* @__PURE__ */ B(F.Portal, {
					container: a,
					children: /* @__PURE__ */ V(F.Content, {
						align: "start",
						sideOffset: 4,
						className: H(Re, "min-w-44"),
						onClick: l,
						children: [
							/* @__PURE__ */ V(F.Item, {
								className: ze,
								onSelect: () => t.trash(e.id),
								children: [
									/* @__PURE__ */ B(A, {
										className: "size-3.5 text-ink-quiet",
										"aria-hidden": !0
									}),
									/* @__PURE__ */ B("span", {
										className: "flex-1",
										children: "Delete note"
									}),
									/* @__PURE__ */ B("kbd", {
										className: "font-sans text-xs text-ink-quiet",
										children: "#"
									})
								]
							}),
							/* @__PURE__ */ V(F.Item, {
								className: ze,
								onSelect: () => t.copy(e.id),
								children: [/* @__PURE__ */ B(b, {
									className: "size-3.5 text-ink-quiet",
									"aria-hidden": !0
								}), "Make a copy"]
							}),
							/* @__PURE__ */ V(F.Item, {
								className: ze,
								onSelect: () => t.checkboxes(e.id),
								children: [e.items ? /* @__PURE__ */ B(j, {
									className: "size-3.5 text-ink-quiet",
									"aria-hidden": !0
								}) : /* @__PURE__ */ B(ee, {
									className: "size-3.5 text-ink-quiet",
									"aria-hidden": !0
								}), e.items ? "Hide checkboxes" : "Show checkboxes"]
							})
						]
					})
				})]
			})
		]
	});
}
function We({ paper: e, label: t, on: n, onPick: r }) {
	return /* @__PURE__ */ B(K, {
		label: t,
		children: /* @__PURE__ */ B("button", {
			"data-paper": e,
			"aria-label": t,
			"aria-pressed": n,
			onClick: r,
			className: H("grid size-7 place-items-center rounded-full border outline-none transition-[box-shadow,border-color] duration-(--dur-tap) focus-visible:ring-3 focus-visible:ring-ring/50", e ? "border-(--paper-edge) bg-paper" : "border-border bg-card text-ink-quiet", n ? "ring-2 ring-foreground/40" : "hover:border-foreground/30"),
			children: n ? /* @__PURE__ */ B(h, {
				className: "size-3.5 text-foreground",
				"aria-hidden": !0
			}) : !e && /* @__PURE__ */ B(m, {
				className: "size-3.5",
				"aria-hidden": !0
			})
		})
	});
}
function Ge({ note: e, all: t, acts: n, onOpenChange: r, className: i }) {
	let a = G(), [o, s] = l(""), c = o.trim(), u = t.filter((e) => e.toLowerCase().includes(c.toLowerCase())), d = t.some((e) => e.toLowerCase() === c.toLowerCase()), f = (t) => n.labels(e.id, e.labels.includes(t) ? e.labels.filter((e) => e !== t) : [...e.labels, t]);
	return /* @__PURE__ */ V(L.Root, {
		onOpenChange: (e) => {
			e || s(""), r(e);
		},
		children: [/* @__PURE__ */ B(K, {
			label: "Labels",
			children: /* @__PURE__ */ B(L.Trigger, {
				asChild: !0,
				children: /* @__PURE__ */ B(U, {
					variant: "ghost",
					size: "icon-sm",
					"aria-label": "Labels",
					className: i,
					children: /* @__PURE__ */ B(k, {})
				})
			})
		}), /* @__PURE__ */ B(L.Portal, {
			container: a,
			children: /* @__PURE__ */ V(L.Content, {
				side: "bottom",
				align: "start",
				sideOffset: 4,
				className: H(Re, "flex w-60 flex-col"),
				onClick: (e) => e.stopPropagation(),
				children: [
					/* @__PURE__ */ B("p", {
						className: "px-2 pt-2 pb-1 text-[13px] font-semibold",
						children: "Label note"
					}),
					/* @__PURE__ */ B("input", {
						autoFocus: !0,
						value: o,
						onChange: (e) => s(e.target.value),
						onKeyDown: (r) => {
							if (r.key !== "Enter" || !c) return;
							r.preventDefault();
							let i = t.find((e) => e.toLowerCase() === c.toLowerCase());
							i ? f(i) : n.labels(e.id, [...e.labels, c]), s("");
						},
						placeholder: "Enter label name",
						"aria-label": "Label name",
						className: "mx-1 mb-1 h-8 rounded-sm bg-muted px-2 text-sm outline-none placeholder:text-ink-quiet"
					}),
					/* @__PURE__ */ B("div", {
						className: "flex max-h-56 flex-col overflow-y-auto",
						children: u.map((t) => /* @__PURE__ */ V("button", {
							onClick: () => f(t),
							className: H(ze, "text-left hover:bg-muted focus-visible:bg-muted"),
							children: [/* @__PURE__ */ B("span", {
								className: H("grid size-4 shrink-0 place-items-center rounded-[4px] border transition-colors duration-(--dur-tap)", e.labels.includes(t) ? "border-primary bg-primary text-primary-foreground" : "border-keyline"),
								"aria-hidden": !0,
								children: e.labels.includes(t) && /* @__PURE__ */ B(h, { className: "size-3" })
							}), /* @__PURE__ */ B("span", {
								className: "min-w-0 flex-1 truncate",
								children: t
							})]
						}, t))
					}),
					c && !d && /* @__PURE__ */ V("button", {
						onClick: () => {
							n.labels(e.id, [...e.labels, c]), s("");
						},
						className: H(ze, "border-t border-rule text-left hover:bg-muted"),
						children: [/* @__PURE__ */ B(E, {
							className: "size-3.5 text-ink-quiet",
							"aria-hidden": !0
						}), /* @__PURE__ */ V("span", {
							className: "min-w-0 flex-1 truncate",
							children: [
								"Create “",
								/* @__PURE__ */ B("span", {
									className: "font-medium",
									children: c
								}),
								"”"
							]
						})]
					})
				]
			})
		})]
	});
}
// src/Card.tsx
function Ke(e) {
	let t = e.target.closest("[data-caret]");
	if (!t?.dataset.caret) return;
	let n = document, r = n.caretPositionFromPoint?.(e.clientX, e.clientY), i = r ? null : n.caretRangeFromPoint?.(e.clientX, e.clientY), a = r?.offsetNode ?? i?.startContainer, o = r?.offset ?? i?.startOffset ?? 0, s = t.textContent?.length ?? 0;
	if (a && t.contains(a)) {
		let e = document.createRange();
		e.selectNodeContents(t), e.setEnd(a, o), s = e.toString().length;
	}
	let [c, l] = t.dataset.caret.split(":");
	return {
		field: c,
		id: l,
		at: s
	};
}
function qe({ note: e, acts: t, all: n, dragging: r, named: i, onOpen: a, onLabel: o }) {
	let [s, c] = l(!1), u = !!e.collapsed && !e.trashed, d = e.title || e.body.split("\n").find((e) => e.trim())?.trim() || e.items?.find((e) => e.text.trim())?.text || "Empty note";
	return /* @__PURE__ */ V("div", {
		role: "button",
		tabIndex: 0,
		"data-card": e.id,
		"data-paper": e.color,
		"aria-label": e.title || e.body.slice(0, 40) || e.items?.[0]?.text || "Note",
		onClick: (t) => a(e.id, Ke(t)),
		onKeyDown: (t) => {
			t.key === "Enter" && t.target === t.currentTarget && (t.preventDefault(), a(e.id));
		},
		style: i ? {
			viewTransitionName: `note-${e.id}`,
			viewTransitionClass: "sn-note"
		} : void 0,
		className: H("group/note relative flex cursor-default flex-col rounded-md border text-left outline-none select-none", "transition-[box-shadow,border-color,rotate,scale] duration-(--dur-card) ease-(--ease-out-soft)", "focus-visible:ring-3 focus-visible:ring-ring/50", e.color ? "border-(--paper-edge) bg-paper text-paper-text" : "border-border bg-card", r ? "rotate-2 scale-[1.02] shadow-[var(--shadow-note-up)]" : "shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-lifted)]", e.color && "sn-paper-fold", !e.color && !r && "hover:border-border-strong"),
		children: [
			u ? /* @__PURE__ */ B("div", {
				className: "py-3 pr-16 pl-4",
				children: /* @__PURE__ */ B("p", {
					"data-caret": e.title ? "title" : void 0,
					className: H("cursor-text self-start text-note-title leading-tight-x break-words", e.title ? "font-semibold" : "line-clamp-1 text-ink-quiet"),
					children: d
				})
			}) : /* @__PURE__ */ V("div", {
				className: "flex flex-col gap-2 px-4 pt-3 pb-1",
				children: [
					e.title && /* @__PURE__ */ B("p", {
						"data-caret": "title",
						className: "cursor-text self-start pr-16 text-note-title leading-tight-x font-semibold break-words",
						children: e.title
					}),
					e.items ? /* @__PURE__ */ B(Ee, {
						items: e.items,
						readOnly: !!e.trashed,
						onTick: (n) => e.items && t.items(e.id, e.items.map((e) => n.includes(e.id) ? {
							...e,
							done: !0,
							doneAt: Date.now(),
							working: void 0
						} : e))
					}) : e.body && /* @__PURE__ */ B("p", {
						"data-caret": "body",
						className: H("line-clamp-[14] cursor-text text-note leading-note break-words whitespace-pre-wrap", !e.title && "pr-16"),
						children: Ie(e.body).map(({ part: e, link: t }, n) => t ? /* @__PURE__ */ B("a", {
							href: e,
							target: "_blank",
							rel: "noopener",
							onClick: (e) => e.stopPropagation(),
							className: "underline decoration-current/30 underline-offset-2 hover:decoration-current",
							children: e
						}, n) : e)
					}),
					$(e) && /* @__PURE__ */ B("p", {
						className: "text-base text-ink-quiet",
						children: "Empty note"
					}),
					e.labels.length > 0 && /* @__PURE__ */ B("div", {
						className: "flex flex-wrap gap-2 pt-1",
						children: e.labels.map((e) => /* @__PURE__ */ B("button", {
							onClick: (t) => {
								t.stopPropagation(), o(e);
							},
							className: "max-w-full truncate rounded-full bg-foreground/[0.06] px-3 text-xs leading-5 font-medium outline-none transition-colors duration-(--dur-tap) hover:bg-foreground/10 focus-visible:ring-3 focus-visible:ring-ring/50",
							children: e
						}, e))
					})
				]
			}),
			!e.trashed && /* @__PURE__ */ V("div", {
				className: H("absolute top-2 right-2 flex opacity-0 transition-opacity duration-(--dur-tap) group-hover/note:opacity-100 has-focus-visible:opacity-100", s && "opacity-100"),
				children: [/* @__PURE__ */ B(He, {
					note: e,
					acts: t
				}), /* @__PURE__ */ B(Ve, {
					note: e,
					acts: t
				})]
			}),
			!u && /* @__PURE__ */ B(Ue, {
				note: e,
				acts: t,
				all: n,
				onOpenChange: c,
				className: H("px-2 pb-2 opacity-0 transition-opacity duration-(--dur-tap) group-hover/note:opacity-100 group-focus-within/note:opacity-100", (s || r) && "opacity-100")
			})
		]
	});
}
// src/Editor.tsx
function Je({ note: e, readOnly: t, onChange: n, start: r, caret: i, placeholder: o = "Note" }) {
	let s = c(null), l = c(null), u = c(null);
	return a(() => {
		ye(s.current), ye(l.current);
	}), a(() => {
		if (t || i?.field === "item" && e.items) return;
		let n = i?.field === "title" ? s.current : i?.field === "body" ? l.current : null;
		if (i && n) {
			n.focus(), n.setSelectionRange(i.at, i.at);
			return;
		}
		if (!r) return;
		if (r === "title") return s.current?.focus();
		let a = l.current;
		a && (a.focus(), r === "end" && a.setSelectionRange(a.value.length, a.value.length));
	}, []), /* @__PURE__ */ V("div", {
		ref: u,
		className: "flex flex-col gap-1",
		children: [/* @__PURE__ */ B("textarea", {
			ref: s,
			rows: 1,
			value: e.title,
			readOnly: t,
			onChange: (e) => n({ title: e.target.value.replace(/\n/g, " ") }),
			onKeyDown: (e) => {
				e.key === "Enter" && (e.preventDefault(), (l.current ?? u.current?.querySelector("[aria-label='Add a list item'], [aria-label='List item']"))?.focus());
			},
			placeholder: "Title",
			"aria-label": "Title",
			className: "resize-none overflow-hidden bg-transparent text-lg leading-tight-x font-semibold outline-none placeholder:text-foreground/40"
		}), e.items ? /* @__PURE__ */ B("div", {
			className: "-ml-6 pt-1",
			children: /* @__PURE__ */ B(we, {
				items: e.items,
				readOnly: t,
				autoFocus: r === "body",
				caret: i?.field === "item" && i.id ? {
					id: i.id,
					at: i.at
				} : void 0,
				onChange: (e) => n({ items: e })
			})
		}) : /* @__PURE__ */ B("textarea", {
			ref: l,
			rows: 1,
			value: e.body,
			readOnly: t,
			onChange: (e) => n({ body: e.target.value }),
			placeholder: o,
			"aria-label": "Note",
			className: "min-h-6 resize-none overflow-hidden bg-transparent text-note leading-note outline-none placeholder:text-foreground/40"
		})]
	});
}
function Ye({ note: e, acts: t, all: n, caret: r, onChange: a, onClose: o }) {
	let s = G(), l = c(null), d = c(o);
	d.current = o, i(() => {
		let e = (e) => {
			l.current?.querySelector("[aria-haspopup][aria-expanded='true']") || (e.key === "Escape" || e.key === "Enter" && (e.metaKey || e.ctrlKey)) && (e.preventDefault(), d.current());
		};
		return window.addEventListener("keydown", e, !0), () => window.removeEventListener("keydown", e, !0);
	}, []);
	let f = !!e.trashed;
	return u(/* @__PURE__ */ B("div", {
		className: "fixed inset-0 z-40 flex justify-center overflow-y-auto bg-background/75 px-4 pt-[12vh] pb-10 backdrop-blur-[2px] sn-anim-fade",
		onMouseDown: (e) => {
			e.target === e.currentTarget && d.current();
		},
		children: /* @__PURE__ */ V("div", {
			ref: l,
			role: "dialog",
			"aria-modal": !0,
			"aria-label": e.title || "Note",
			"data-paper": e.color,
			style: {
				viewTransitionName: `note-${e.id}`,
				viewTransitionClass: "sn-note"
			},
			className: H("relative flex h-fit w-full max-w-[600px] flex-col rounded-xl border shadow-[var(--shadow-note-up)]", e.color ? "border-(--paper-edge) bg-paper text-paper-text" : "border-border bg-card"),
			children: [
				f && /* @__PURE__ */ B("p", {
					className: "rounded-t-xl border-b border-foreground/10 px-5 py-2 text-[13px] text-ink-quiet",
					children: "You can't edit a note in Trash. Restore it to make changes."
				}),
				/* @__PURE__ */ B("div", {
					className: "px-5 pt-4 pb-3",
					children: /* @__PURE__ */ B(Je, {
						note: e,
						readOnly: f,
						onChange: a,
						start: f ? void 0 : "end",
						caret: r
					})
				}),
				!f && /* @__PURE__ */ B(Ve, {
					note: e,
					acts: t,
					className: "absolute top-3 right-3"
				}),
				e.labels.length > 0 && /* @__PURE__ */ B("div", {
					className: "flex flex-wrap gap-2 px-5 pb-2",
					children: e.labels.map((n) => /* @__PURE__ */ V("span", {
						className: "group/chip flex items-center gap-1 rounded-full bg-foreground/[0.06] pr-1 pl-3 text-xs leading-5 font-medium",
						children: [n, !f && /* @__PURE__ */ B("button", {
							"aria-label": `Remove label ${n}`,
							onClick: () => t.labels(e.id, e.labels.filter((e) => e !== n)),
							className: "grid size-4 place-items-center rounded-full text-ink-quiet opacity-0 outline-none transition-opacity duration-(--dur-tap) group-hover/chip:opacity-100 hover:bg-foreground/10 hover:text-foreground focus-visible:opacity-100",
							children: /* @__PURE__ */ B(M, {
								className: "size-3",
								"aria-hidden": !0
							})
						})]
					}, n))
				}),
				/* @__PURE__ */ V("div", {
					className: "flex items-center gap-1 px-2 pt-1 pb-2",
					children: [
						f ? /* @__PURE__ */ V(z, { children: [/* @__PURE__ */ V(U, {
							variant: "ghost",
							size: "sm",
							onClick: () => t.forever(e.id),
							className: "text-ink-quiet hover:bg-foreground/5 hover:text-foreground",
							children: [/* @__PURE__ */ B(A, {}), " Delete forever"]
						}), /* @__PURE__ */ V(U, {
							variant: "ghost",
							size: "sm",
							onClick: () => t.restore(e.id),
							className: "text-ink-quiet hover:bg-foreground/5 hover:text-foreground",
							children: [/* @__PURE__ */ B(D, {}), " Restore"]
						})] }) : /* @__PURE__ */ B(Ue, {
							note: e,
							acts: t,
							all: n
						}),
						/* @__PURE__ */ B("span", {
							className: "ml-auto pr-2 text-xs text-ink-quiet tabular-nums",
							children: Le(e.edited)
						}),
						/* @__PURE__ */ B(K, {
							label: "Close",
							keys: "Esc",
							children: /* @__PURE__ */ B(U, {
								variant: "ghost",
								size: "sm",
								onClick: o,
								className: "hover:bg-foreground/5",
								children: "Close"
							})
						})
					]
				})
			]
		})
	}), s ?? document.body);
}
function Xe({ note: e, acts: t, all: n, onOpen: r, onChange: a, onClose: o, wide: s = !1 }) {
	let l = c(null), u = c(o);
	return u.current = o, i(() => {
		if (!e) return;
		let t = (e) => {
			let t = e.target;
			l.current?.contains(t) || t.closest("[data-radix-popper-content-wrapper]") || u.current();
		}, n = (e) => {
			e.key === "Escape" && !l.current?.querySelector("[aria-haspopup][aria-expanded='true']") && u.current();
		};
		return document.addEventListener("pointerdown", t), window.addEventListener("keydown", n, !0), () => {
			document.removeEventListener("pointerdown", t), window.removeEventListener("keydown", n, !0);
		};
	}, [!!e]), e ? /* @__PURE__ */ V("div", {
		ref: l,
		"data-paper": e.color,
		className: H("sn-anim-fade relative flex w-full flex-col rounded-md border", !s && "mx-auto max-w-[600px]", " shadow-[var(--shadow-note-up)] transition-[background-color] duration-(--dur-card)", e.color ? "border-(--paper-edge) bg-paper text-paper-text" : "border-border bg-card"),
		children: [
			/* @__PURE__ */ B("div", {
				className: "px-4 pt-3 pb-2",
				children: /* @__PURE__ */ B(Je, {
					note: e,
					onChange: a,
					start: "body",
					placeholder: "Take a note…"
				})
			}),
			/* @__PURE__ */ B(Ve, {
				note: e,
				acts: t,
				className: "absolute top-2 right-2"
			}),
			e.labels.length > 0 && /* @__PURE__ */ B("div", {
				className: "flex flex-wrap gap-2 px-4 pb-2",
				children: e.labels.map((e) => /* @__PURE__ */ B("span", {
					className: "rounded-full bg-foreground/[0.06] px-3 text-xs leading-5 font-medium",
					children: e
				}, e))
			}),
			/* @__PURE__ */ V("div", {
				className: "flex items-center gap-1 px-2 pb-2",
				children: [/* @__PURE__ */ B(Ue, {
					note: e,
					acts: t,
					all: n
				}), /* @__PURE__ */ B(U, {
					variant: "ghost",
					size: "sm",
					onClick: o,
					className: "ml-auto hover:bg-foreground/5",
					children: "Close"
				})]
			})
		]
	}) : /* @__PURE__ */ V("div", {
		className: H("flex h-12 w-full items-center", !s && "mx-auto max-w-[600px]", " rounded-md border border-border bg-card pr-2 shadow-[var(--shadow-lifted)] transition-[border-color] duration-(--dur-tap) hover:border-border-strong"),
		children: [/* @__PURE__ */ B("button", {
			onClick: () => r(!1),
			className: "h-full min-w-0 flex-1 cursor-text px-4 text-left text-sm font-medium text-muted-foreground outline-none",
			children: "Take a note…"
		}), /* @__PURE__ */ B(K, {
			label: "New list",
			keys: "L",
			children: /* @__PURE__ */ B(U, {
				variant: "ghost",
				size: "icon",
				"aria-label": "New list",
				onClick: () => r(!0),
				className: "text-ink-quiet",
				children: /* @__PURE__ */ B(ee, {})
			})
		})]
	});
}
// src/Grid.tsx
var Ze = 236, Qe = 12;
function $e({ notes: e, hidden: t, disabled: n, onMove: r, children: u }) {
	let d = c(null), [f, p] = l(0), m = c(/* @__PURE__ */ new Map()), h = c(/* @__PURE__ */ new Map()), g = c(/* @__PURE__ */ new Map()), [, _] = s((e) => e + 1, 0), [v, y] = l(null), b = c(v);
	b.current = v;
	let x = c(/* @__PURE__ */ new Set()), S = c(!1), [ee, te] = l(!1);
	i(() => {
		let e = setTimeout(() => te(!0), 1200);
		return () => clearTimeout(e);
	}, []);
	let [C, w] = l(!1), T = c(void 0);
	i(() => () => clearTimeout(T.current), []);
	let E = o(() => new ResizeObserver((e) => {
		let t = !1;
		for (let n of e) {
			let e = n.target;
			if (e === d.current) {
				p(e.clientWidth);
				continue;
			}
			let r = e.dataset.note, i = e.offsetHeight;
			r && m.current.get(r) !== i && (m.current.set(r, i), t = !0);
		}
		t && (w(!0), clearTimeout(T.current), T.current = setTimeout(() => w(!1), 120), _());
	}), []);
	i(() => () => E.disconnect(), [E]), a(() => {
		d.current && (p(d.current.clientWidth), E.observe(d.current));
	}, [E]), a(() => {
		let e = !1;
		h.current.forEach((t, n) => {
			let r = t.offsetHeight;
			m.current.get(n) !== r && (m.current.set(n, r), e = !0);
		}), e && _();
	});
	let D = v?.order ?? e.map((e) => e.id), O = Math.max(1, Math.floor((f + Qe) / 248)), ne = O > 0 && f > 0 ? (f - Qe * (O - 1)) / O : Ze, k = Array(O).fill(0), A = /* @__PURE__ */ new Map();
	for (let e of D) {
		let t = k.indexOf(Math.min(...k));
		A.set(e, {
			x: t * (ne + Qe),
			y: k[t]
		}), k[t] += (m.current.get(e) ?? 0) + Qe;
	}
	let j = {
		at: A,
		height: Math.max(0, Math.max(...k) - Qe),
		w: ne
	}, M = c(j);
	M.current = j, i(() => {
		D.forEach((e) => x.current.add(e));
	});
	function N(e) {
		let t = d.current.getBoundingClientRect();
		return {
			x: e.clientX - t.left,
			y: e.clientY - t.top
		};
	}
	function re(t, i) {
		if (n || t.button !== 0 || t.target.closest("button, a, input, textarea, [role=checkbox]")) return;
		let a = {
			x: t.clientX,
			y: t.clientY
		}, o = j.at.get(i), s = N(t.nativeEvent), c = !1, l = (t) => {
			if (!c) {
				if (Math.hypot(t.clientX - a.x, t.clientY - a.y) < 6) return;
				c = !0, document.body.style.cursor = "grabbing", y({
					id: i,
					dx: s.x - o.x,
					dy: s.y - o.y,
					x: o.x,
					y: o.y,
					order: e.map((e) => e.id),
					over: null
				});
			}
			let n = N(t);
			y((e) => {
				if (!e) return e;
				let t = n.x - e.dx, r = n.y - e.dy, { at: i, w: a } = M.current, o = null;
				for (let t of e.order) {
					if (t === e.id) continue;
					let r = i.get(t), s = m.current.get(t) ?? 0;
					r && n.x >= r.x && n.x <= r.x + a && n.y >= r.y && n.y <= r.y + s && (o = t);
				}
				if (!o || o === e.over) return {
					...e,
					x: t,
					y: r,
					over: o
				};
				let s = e.order.filter((t) => t !== e.id), c = s.indexOf(o) + +(e.order.indexOf(o) > e.order.indexOf(e.id));
				return s.splice(c, 0, e.id), {
					...e,
					x: t,
					y: r,
					over: o,
					order: s
				};
			});
		}, u = () => {
			if (window.removeEventListener("pointermove", l), window.removeEventListener("pointerup", u), window.removeEventListener("pointercancel", u), document.body.style.cursor = "", !c) return;
			S.current = !0, setTimeout(() => S.current = !1, 0);
			let t = b.current;
			if (y(null), !t) return;
			let n = t.order.indexOf(t.id);
			n !== e.findIndex((e) => e.id === t.id) && r(t.id, n);
		};
		window.addEventListener("pointermove", l), window.addEventListener("pointerup", u), window.addEventListener("pointercancel", u);
	}
	let ie = new Map(e.map((e) => [e.id, e]));
	function P(e) {
		let t = g.current.get(e);
		return t || (t = (t) => {
			let n = h.current.get(e);
			n && n !== t && (E.unobserve(n), h.current.delete(e)), t && (h.current.set(e, t), E.observe(t));
		}, g.current.set(e, t)), t;
	}
	return /* @__PURE__ */ B("div", {
		ref: d,
		className: "relative",
		style: { height: j.height },
		children: D.map((e) => {
			let n = ie.get(e);
			if (!n) return null;
			let r = v?.id === e, i = r ? {
				x: v.x,
				y: v.y
			} : j.at.get(e) ?? {
				x: 0,
				y: 0
			}, a = ee && x.current.has(e) && !r && !C;
			return /* @__PURE__ */ B("div", {
				"data-note": e,
				ref: P(e),
				onPointerDown: (t) => re(t, e),
				onClickCapture: (e) => {
					S.current && (e.stopPropagation(), e.preventDefault());
				},
				style: {
					width: ne,
					transform: `translate3d(${i.x}px, ${i.y}px, 0)`
				},
				className: H("absolute top-0 left-0", a && "transition-transform duration-(--dur-drawer) ease-(--ease-out-soft)", r ? "z-20" : "z-0", t === e && "invisible", ee && !x.current.has(e) && "sn-anim-rise"),
				children: u(n, r)
			}, e);
		})
	});
}
// src/Shortcuts.tsx
var et = [
	{
		name: "Anywhere",
		keys: [
			["New note", "C"],
			["New list", "L"],
			["Show shortcuts", "?"]
		]
	},
	{
		name: "Notes",
		keys: [
			["Next or previous note", "J  K"],
			["Open note", "Enter"],
			["Archive or unarchive", "E"],
			["Pin or unpin", "F"],
			["Delete", "#"],
			["Undo or redo", "⌘Z  ⇧⌘Z"]
		]
	},
	{
		name: "In a note",
		keys: [
			["Close", "Esc  ⌘Enter"],
			["New list item", "Enter"],
			["Join with the item above", "⌫"],
			["Make it a sub-item", "Tab"],
			["Take it out", "⇧Tab"],
			["Undo or redo in a list", "⌘Z  ⇧⌘Z"]
		]
	}
];
function tt() {
	let e = G(), [t, n] = l(!1), [r, a] = l(!1);
	return i(() => {
		let e = (e) => {
			let t = document.activeElement;
			t && (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable) || (e.key === "?" ? (e.preventDefault(), a((e) => !e)) : e.key === "Escape" && a(!1));
		};
		return document.addEventListener("keydown", e), () => document.removeEventListener("keydown", e);
	}, []), /* @__PURE__ */ V(I.Root, {
		open: t || r,
		onOpenChange: n,
		openDelay: 80,
		closeDelay: 160,
		children: [/* @__PURE__ */ B(I.Trigger, {
			asChild: !0,
			children: /* @__PURE__ */ B(U, {
				variant: "neutral",
				size: "icon",
				"aria-label": "Keyboard shortcuts",
				onClick: () => a((e) => !e),
				className: "fixed right-6 bottom-6 z-30 text-ink-quiet hover:text-foreground max-sm:hidden",
				children: /* @__PURE__ */ B(S, {})
			})
		}), /* @__PURE__ */ B(I.Portal, {
			container: e,
			children: /* @__PURE__ */ B(I.Content, {
				side: "top",
				align: "end",
				sideOffset: 8,
				className: H(Re, "flex w-72 flex-col gap-3 p-4"),
				children: et.map((e) => /* @__PURE__ */ V("div", {
					className: "flex flex-col gap-2",
					children: [/* @__PURE__ */ B("p", {
						className: "text-[13px] font-semibold",
						children: e.name
					}), e.keys.map(([e, t]) => /* @__PURE__ */ V("div", {
						className: "flex items-center justify-between gap-3 text-[13px] text-muted-foreground",
						children: [/* @__PURE__ */ B("span", { children: e }), /* @__PURE__ */ B("span", {
							className: "flex gap-1",
							children: t.split("  ").map((e) => /* @__PURE__ */ B("kbd", {
								className: "min-w-6 rounded-sm bg-muted px-2 text-center font-sans text-xs leading-5 font-medium text-foreground",
								children: e
							}, e))
						})]
					}, e + t))]
				}, e.name))
			})
		})]
	});
}
// src/StickyNotes.tsx
function nt(e) {
	let t = new Map(e.map((e) => [e.id, q()]));
	return e.map((e) => ({
		...e,
		id: t.get(e.id),
		...e.parent && { parent: t.get(e.parent) }
	}));
}
var rt = {
	shared: "",
	local: "",
	failed: "Couldn't save. Your notes are kept in this browser"
}, it = () => {
	let e = document.activeElement;
	return !!e && (/INPUT|TEXTAREA|SELECT/.test(e.tagName) || e.isContentEditable);
};
function at(e) {
	let t = document;
	return !t.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches ? (d(e), Promise.resolve()) : t.startViewTransition(() => d(e)).updateCallbackDone;
}
function ot({ storage: e, storageKey: t = "sticky-notes", query: n = "", shortcuts: r = !0, shortcutsHelp: a = !1, className: o, style: s }) {
	let u = c(null), [d, f] = l(null);
	return i(() => {
		let e = document.createElement("div");
		return e.className = "sticky-notes sticky-notes-layer", document.body.appendChild(e), f(e), () => e.remove();
	}, []), /* @__PURE__ */ B("div", {
		ref: u,
		className: H("sticky-notes", o),
		style: s,
		children: /* @__PURE__ */ B(W.Provider, {
			value: d,
			children: /* @__PURE__ */ V(ce, { children: [/* @__PURE__ */ B(st, {
				root: u,
				portal: d,
				storage: e,
				storageKey: t,
				query: n,
				shortcuts: r
			}), a && /* @__PURE__ */ B(tt, {})] })
		})
	});
}
function st({ root: e, portal: t, storage: n, storageKey: r, query: a, shortcuts: s }) {
	let { notes: u, sync: p, put: m, update: h, remove: g, open: _, all: v } = Pe(n, r), [y, b] = l({ kind: "notes" }), [x, S] = l(null), [ee, te] = l(), [C, w] = l(null), [T, E] = l(null), [D, O] = l(null), j = o(() => Object.values(u).filter(Q), [u]), M = o(() => [...new Set(j.filter((e) => !e.trashed).flatMap((e) => e.labels))].sort((e, t) => e.localeCompare(t)), [j]);
	i(() => {
		y.kind === "label" && !M.includes(y.label) && b({ kind: "notes" });
	}, [M, y]);
	let N = a.trim().toLowerCase(), re = (e) => !N || `${e.title}\n${e.body}\n${(e.items ?? []).map((e) => e.text).join("\n")}\n${e.labels.join(" ")}`.toLowerCase().includes(N), ie = (e) => e.id === T ? !1 : y.kind === "trash" ? !!e.trashed : e.trashed ? !1 : y.kind === "archive" ? e.archived : e.archived ? !1 : y.kind === "notes" || y.kind === "label" && e.labels.includes(y.label), P = j.filter((e) => ie(e) && re(e)), F = (e, t) => t.order - e.order, I = y.kind === "trash" ? [{
		id: "trash",
		name: "",
		notes: P.slice().sort((e, t) => (t.trashed ?? 0) - (e.trashed ?? 0))
	}] : y.kind === "archive" ? [{
		id: "archive",
		name: "",
		notes: P.slice().sort(F)
	}] : [{
		id: "pinned",
		name: "Pinned",
		notes: P.filter((e) => e.pinned).sort(F)
	}, {
		id: "others",
		name: "Others",
		notes: P.filter((e) => !e.pinned).sort(F)
	}], L = I.flatMap((e) => e.notes), ae = I.length === 2 && I[0].notes.length > 0, R = (e) => {
		let t = v()[e];
		return Q(t) ? t : null;
	}, z = c({
		back: [],
		ahead: []
	});
	function oe(e) {
		let t = (e ? z.current.back : z.current.ahead).pop(), n = t && R(t.id);
		return !t || !n?.items ? !1 : ((e ? z.current.ahead : z.current.back).push({
			id: n.id,
			items: n.items
		}), h(n.id, { items: t.items }, !0), !0);
	}
	let W = (e, t) => O({
		key: Date.now(),
		text: e,
		undo: t && (() => (m(t), O(null)))
	});
	function G(e, t) {
		_.current = e, z.current = {
			back: [],
			ahead: []
		}, te(t), d(() => w(e)), at(() => S(e));
	}
	function ce() {
		let t = x;
		if (!t) return;
		_.current = null;
		let n = R(t);
		d(() => w(t));
		let r = at(() => S(null));
		n && $(n) && !n.trashed && (g([t]), W("Empty note discarded")), r.then(() => e.current?.querySelector(`[data-card="${t}"]`)?.focus({ preventScroll: !0 })), setTimeout(() => w((e) => e === t ? null : e), 600);
	}
	function K(e) {
		if (T) return;
		let t = Me(v(), {
			items: e ? [] : void 0,
			labels: y.kind === "label" ? [y.label] : []
		});
		m([t]), E(t.id), y.kind !== "notes" && y.kind !== "label" && b({ kind: "notes" });
	}
	function ue() {
		let e = T ? R(T) : null;
		E(null), e && $(e) && g([e.id]);
	}
	let J = (e) => {
		e === T && E(null), e === x && ce();
	}, Y = {
		pin: (e) => {
			let t = R(e);
			t && (h(e, {
				pinned: !t.pinned,
				archived: !1
			}), t.archived && W("Note unarchived and pinned", [t]));
		},
		collapse: (e) => {
			let t = R(e);
			t && h(e, { collapsed: !t.collapsed });
		},
		color: (e, t) => h(e, { color: t }),
		labels: (e, t) => h(e, { labels: t }),
		items: (e, t) => {
			let n = R(e);
			n?.items && (z.current = {
				back: [...z.current.back.slice(-49), {
					id: e,
					items: n.items
				}],
				ahead: []
			}), h(e, { items: t }, !0);
		},
		archive: (n, r) => {
			let i = R(n);
			if (!i) return;
			let a = e.current?.querySelector(`[data-card="${n}"]`);
			r && !x && a && le(a, e.current?.querySelector("[data-place=\"archive\"]") ?? null, "sn-anim-bump", t), J(n), h(n, {
				archived: r,
				pinned: !1
			}), W(r ? "Note archived" : "Note unarchived", [i]);
		},
		trash: (e) => {
			let t = R(e);
			t && (J(e), h(e, {
				trashed: Date.now(),
				pinned: !1
			}), W("Note moved to Trash", [t]));
		},
		restore: (e) => {
			let t = R(e);
			t && (h(e, { trashed: void 0 }), W("Note restored", [t]));
		},
		forever: (e) => {
			let t = R(e);
			t && (J(e), g([e]), W("Note deleted", [t]));
		},
		copy: (e) => {
			let t = R(e);
			if (!t) return;
			let n = Me(v(), {
				title: t.title,
				body: t.body,
				items: t.items && nt(t.items),
				color: t.color,
				labels: t.labels,
				archived: t.archived
			});
			m([{
				...n,
				order: t.order + .5
			}]);
		},
		checkboxes: (e) => {
			let t = R(e);
			if (t) {
				if (t.items) h(e, {
					items: void 0,
					body: t.items.map((e) => (e.parent ? "    " : "") + e.text).join("\n")
				}, !0);
				else {
					let n, r = t.body.split("\n").filter((e) => e.trim()).map((e) => {
						let t = {
							id: q(),
							text: e.trim(),
							done: !1
						};
						return /^\s/.test(e) && n ? {
							...t,
							parent: n
						} : (n = t.id, t);
					});
					h(e, {
						body: "",
						items: r
					}, !0);
				}
			}
		}
	};
	function de() {
		let e = j.filter((e) => e.trashed);
		e.length && (g(e.map((e) => e.id)), W(e.length === 1 ? "1 note deleted" : `${e.length} notes deleted`, e));
	}
	let fe = c(() => {});
	fe.current = (n) => {
		if (!s || x || T) return;
		let r = document.activeElement;
		if (r && r !== document.body && !e.current?.contains(r) && !t?.contains(r)) return;
		if ((n.metaKey || n.ctrlKey) && n.key.toLowerCase() === "z" && !it()) {
			if (!n.shiftKey && D?.undo) return n.preventDefault(), D.undo();
			if (oe(!n.shiftKey)) return n.preventDefault();
		}
		if (it() || n.metaKey || n.ctrlKey || n.altKey) return;
		let i = document.activeElement?.closest("[data-card]")?.dataset.card, a = (t) => e.current?.querySelector(`[data-card="${t}"]`), o = n.shiftKey && n.code === "Digit3" ? "#" : n.key;
		if (n.key === "c" || n.key === "l") n.preventDefault(), K(n.key === "l");
		else if (n.key === "j" || n.key === "k") {
			n.preventDefault();
			let e = i ? L.findIndex((e) => e.id === i) : -1, t = e < 0 ? 0 : Math.min(L.length - 1, Math.max(0, e + (n.key === "j" ? 1 : -1))), r = L[t];
			r && (a(r.id)?.focus({ preventScroll: !0 }), a(r.id)?.scrollIntoView({
				block: "nearest",
				behavior: "smooth"
			}));
		} else if (i && (n.key === "e" || o === "#" || n.key === "f")) {
			n.preventDefault();
			let e = R(i);
			if (!e || e.trashed) return;
			let t = L.findIndex((e) => e.id === i);
			if (n.key === "f") return Y.pin(i), requestAnimationFrame(() => a(i)?.focus({ preventScroll: !0 }));
			n.key === "e" ? Y.archive(i, !e.archived) : Y.trash(i);
			let r = L[t + 1] ?? L[t - 1];
			r && requestAnimationFrame(() => a(r.id)?.focus({ preventScroll: !0 }));
		} else n.key === "Escape" && i && document.activeElement.blur();
	}, i(() => {
		let e = (e) => fe.current(e);
		return document.addEventListener("keydown", e), () => document.removeEventListener("keydown", e);
	}, []);
	let pe = x ? R(x) : null, me = T ? R(T) : null, he = {
		archive: j.filter((e) => e.archived && !e.trashed).length,
		trash: j.filter((e) => e.trashed).length
	}, X = (e, t, n, r) => {
		let i = e.kind === y.kind && (e.kind !== "label" || y.kind === "label" && y.label === e.label);
		return /* @__PURE__ */ V("button", {
			"data-place": e.kind,
			onClick: () => b(e),
			"aria-pressed": i,
			className: H("flex h-7 shrink-0 items-center gap-2 rounded-full px-3 text-[13px] font-medium outline-none transition-[background-color,color,box-shadow] duration-(--dur-tap) focus-visible:ring-3 focus-visible:ring-ring/50", i ? "bg-card text-foreground shadow-[var(--shadow-card)]" : "text-muted-foreground hover:bg-muted hover:text-foreground"),
			children: [
				n,
				t,
				!!r && /* @__PURE__ */ B("span", {
					className: "text-ink-quiet tabular-nums",
					children: r
				})
			]
		}, e.kind === "label" ? `label-${e.label}` : e.kind);
	};
	return /* @__PURE__ */ V("div", {
		className: "flex min-w-0 flex-col gap-5",
		children: [
			/* @__PURE__ */ V("div", {
				className: "flex flex-wrap items-start gap-x-4 gap-y-1 max-md:gap-y-4 max-md:flex-col-reverse max-md:items-stretch",
				children: [/* @__PURE__ */ B("div", {
					className: "min-w-0 flex-1 basis-[360px] max-md:basis-auto",
					children: y.kind === "trash" ? /* @__PURE__ */ V("div", {
						className: "flex h-12 items-center gap-3 px-1 text-sm text-muted-foreground",
						children: [/* @__PURE__ */ B("span", { children: "Notes in Trash are deleted after 7 days." }), he.trash > 0 && /* @__PURE__ */ B(U, {
							variant: "link",
							size: "sm",
							onClick: de,
							className: "px-0",
							children: "Empty Trash"
						})]
					}) : y.kind === "archive" ? /* @__PURE__ */ B("p", {
						className: "flex h-12 items-center px-1 text-sm text-muted-foreground",
						children: "Archived notes stay here until you bring them back."
					}) : /* @__PURE__ */ B(Xe, {
						note: me,
						acts: Y,
						all: M,
						onOpen: K,
						onChange: (e) => T && h(T, e, !0),
						onClose: ue,
						wide: !0
					})
				}), /* @__PURE__ */ V("div", {
					className: "flex h-12 shrink-0 flex-wrap items-center gap-1",
					children: [
						rt[p] && /* @__PURE__ */ B("span", {
							className: "mr-2 text-[13px] text-ink-quiet",
							children: rt[p]
						}),
						X({ kind: "notes" }, "Notes", /* @__PURE__ */ B(ne, {
							className: "size-3.5",
							"aria-hidden": !0
						})),
						M.map((e) => X({
							kind: "label",
							label: e
						}, e, /* @__PURE__ */ B(k, {
							className: "size-3.5",
							"aria-hidden": !0
						}))),
						X({ kind: "archive" }, "Archive", /* @__PURE__ */ B(f, {
							className: "size-3.5",
							"aria-hidden": !0
						}), he.archive),
						X({ kind: "trash" }, "Trash", /* @__PURE__ */ B(A, {
							className: "size-3.5",
							"aria-hidden": !0
						}), he.trash)
					]
				})]
			}),
			I.map((e) => e.notes.length === 0 ? null : /* @__PURE__ */ V("section", {
				className: "flex flex-col gap-3",
				"aria-label": e.name || void 0,
				children: [ae && e.name && /* @__PURE__ */ B("h2", {
					className: "px-1 text-sm font-semibold",
					children: e.name
				}), /* @__PURE__ */ B($e, {
					notes: e.notes,
					hidden: x,
					disabled: y.kind === "trash" || !!N,
					onMove: (t, n) => h(t, { order: Fe(e.notes, t, n) }),
					children: (e, t) => /* @__PURE__ */ B(qe, {
						note: e,
						acts: Y,
						all: M,
						dragging: t,
						named: e.id === C && e.id !== x,
						onOpen: G,
						onLabel: (e) => b({
							kind: "label",
							label: e
						})
					})
				})]
			}, e.id)),
			L.length === 0 && /* @__PURE__ */ B("p", {
				className: "p-10 text-center text-sm text-muted-foreground",
				children: N ? `No notes match “${a.trim()}”` : y.kind === "trash" ? "No notes in Trash" : y.kind === "archive" ? "Your archived notes appear here" : y.kind === "label" ? "No notes with this label yet" : "Notes you add appear here"
			}),
			pe && /* @__PURE__ */ B(Ye, {
				note: pe,
				acts: Y,
				all: M,
				caret: ee,
				onChange: (e) => h(pe.id, e, !0),
				onClose: ce
			}),
			D && /* @__PURE__ */ B(se, {
				text: D.text,
				action: D.undo && "Undo",
				onAction: D.undo,
				onClose: () => O(null)
			}, D.key)
		]
	});
}
export { De as PAPERS, ot as StickyNotes, Oe as httpStorage };

//# sourceMappingURL=index.js.map