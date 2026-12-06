/** Open the Ira chat from anywhere, optionally sending a first message. */
export function openIra(message?: string) {
  window.dispatchEvent(new CustomEvent("ira:open", { detail: { message } }));
}
