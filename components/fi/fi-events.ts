/** Open the Fi chat from anywhere, optionally sending a first message. */
export function openFi(message?: string) {
  window.dispatchEvent(new CustomEvent("fi:open", { detail: { message } }));
}
