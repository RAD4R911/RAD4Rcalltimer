/*
 * Vencord userplugin
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Settings } from "@api/Settings";
import ErrorBoundary from "@components/ErrorBoundary";
import { useTimer } from "@utils/react";
import definePlugin, { OptionType } from "@utils/types";
import { React } from "@webpack/common";

import alignedChatInputFix from "./alignedChatInputFix.css?managed";

const PANEL_TIMER_ID = "rad4r-calltimer-panel";

function formatDuration(ms: number) {
    const human = Settings.plugins.RAD4Rcalltimer.format === "human";

    const format = (n: number) => human ? n : n.toString().padStart(2, "0");
    const unit = (s: string) => human ? s : "";
    const delim = human ? " " : ":";

    const d = Math.floor(ms / 86400000);
    const h = Math.floor((ms % 86400000) / 3600000);
    const m = Math.floor(((ms % 86400000) % 3600000) / 60000);
    const s = Math.floor((((ms % 86400000) % 3600000) % 60000) / 1000);

    let res = "";
    if (d) res += `${d}d `;
    if (h || res) res += `${format(h)}${unit("h")}${delim}`;
    if (m || res || !human) res += `${format(m)}${unit("m")}${delim}`;
    res += `${format(s)}${unit("s")}`;

    return res;
}

export default definePlugin({
    name: "RAD4Rcalltimer",
    description: "Adds a live timer to Discord voice calls.",
    tags: ["Voice", "Utility"],
    authors: [{ name: "RAD4R", id: 755936860932669541n }],
    managedStyle: alignedChatInputFix,
    panelStartTime: 0,
    panelInterval: void 0 as NodeJS.Timeout | undefined,

    options: {
        format: {
            type: OptionType.SELECT,
            description: "How the call timer should be displayed",
            options: [
                {
                    label: "30d 23:00:42",
                    value: "stopwatch",
                    default: true
                },
                {
                    label: "30d 23h 00m 42s",
                    value: "human"
                }
            ]
        }
    },

    patches: [{
        find: "renderConnectionStatus(){",
        replacement: {
            match: /(renderConnectionStatus\(\).{0,1000}?lineClamp:1,children:)(\i)(?=,|}\))/,
            replace: "$1[$2,$self.renderTimer(this.props?.channel?.id)]"
        }
    }],

    start() {
        this.panelStartTime = Date.now();
        this.panelInterval = setInterval(() => this.updatePanelTimer(), 1000);
        this.updatePanelTimer();
        console.log("[RAD4Rcalltimer] Started");
    },

    stop() {
        clearInterval(this.panelInterval);
        document.getElementById(PANEL_TIMER_ID)?.remove();
    },

    updatePanelTimer() {
        const panels = document.querySelector("[class*=panels]");
        if (!panels?.textContent?.includes("Voice Connected")) {
            document.getElementById(PANEL_TIMER_ID)?.remove();
            this.panelStartTime = Date.now();
            return;
        }

        const labels = Array.from(panels.querySelectorAll<HTMLElement>("*"));
        const voiceLabel = labels.find(el => el.textContent?.trim() === "Voice Connected");
        const target = voiceLabel?.parentElement;
        if (!target)
            return;

        let timer = document.getElementById(PANEL_TIMER_ID);
        if (!timer) {
            timer = document.createElement("div");
            timer.id = PANEL_TIMER_ID;
            timer.textContent = "00:00";
            target.appendChild(timer);
        }

        timer.textContent = formatDuration(Date.now() - this.panelStartTime);
    },

    renderTimer(channelId: string) {
        return <ErrorBoundary noop>
            <this.Timer channelId={channelId} />
        </ErrorBoundary>;
    },

    Timer({ channelId }: { channelId: string; }) {
        const time = useTimer({
            deps: [channelId]
        });

        return <p style={{ margin: 0, fontFamily: "var(--font-code)" }}>{formatDuration(time)}</p>;
    }
});
