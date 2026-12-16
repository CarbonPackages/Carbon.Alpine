// Resources/Private/Source/Custom/Counter.ts
function getModifierValue(modifiers, modifier, defaultValue) {
    const index = modifiers.indexOf(modifier);
    return index !== -1 ? modifiers[index + 1] : defaultValue;
}
function Counter_default(Alpine) {
    Alpine.directive("counter", (el, { expression, modifiers }, { evaluate }) => {
        expression = evaluate(expression);
        let duration = getModifierValue(modifiers, "duration", 0);
        if (duration) {
            if (duration.endsWith("ms")) {
                duration = parseInt(duration);
            } else if (duration.endsWith("s")) {
                duration = parseInt(duration) * 1e3;
            }
        }
        let separator = getModifierValue(modifiers, "separator", "");
        if (separator === "comma") {
            separator = ",";
        } else if (separator === "point") {
            separator = ".";
        } else if (separator === "apostrophe") {
            separator = "'";
        }
        Alpine.bind(el, {
            "x-data"() {
                return {
                    current: 0,
                    countTo: 0,
                };
            },
            "x-init"() {
                if (typeof expression !== "number") {
                    return;
                }
                this.countTo = expression;
                this.useEase = expression > 10;
                if (!duration) {
                    duration = this.useEase ? 2e3 : 1e3;
                }
                this.totalFrames = Math.round(duration / frameDuration);
            },
            "x-intersect.full.once"() {
                let frame = 0;
                const counter = rafInterval(() => {
                    frame++;
                    const progressValue = frame / this.totalFrames;
                    const progress = this.useEase ? ease(progressValue) : progressValue;
                    const currentCount = Math.round(this.countTo * progress);
                    if (this.current !== currentCount) {
                        this.current = currentCount;
                    }
                    if (frame === this.totalFrames) {
                        counter.clear();
                    }
                }, frameDuration);
            },
            "x-text"() {
                return formatThousands(this.current, separator);
            },
        });
    });
}
var frameDuration = 1e3 / 60;
var dateNow = Date.now;
var raf = window.requestAnimationFrame;
function rafInterval(callback, delay) {
    let start = dateNow();
    let stop = false;
    const intervalFunc = () => {
        dateNow() - start < delay || ((start += delay), callback());
        stop || raf(intervalFunc);
    };
    raf(intervalFunc);
    return {
        clear: () => (stop = true),
    };
}
function formatThousands(number, separator) {
    return number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, separator);
}
function ease(x) {
    return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}
export { Counter_default as default };
