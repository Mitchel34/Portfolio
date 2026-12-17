import assert from "node:assert/strict";
import test from "node:test";
import { handleContact } from "../src/lib/contact";

const form = { name: "Example", email: "example@example.test", message: "A test." };
const request = (body: unknown) => new Request("https://example.test/api/contact", {
  method: "POST", body: JSON.stringify(body),
});

test("contact validates required fields before calling a provider", async () => {
  for (const payload of [null, {}, { ...form, name: 7 }, { ...form, subject: "a\nb" }, { ...form, email: "invalid" }]) {
    const res = await handleContact(request(payload), () => assert.fail("Invalid input reached the provider"));
    assert.equal(res.status, 400);
  }
});

test("only a confirmed send produces the success state", async () => {
  const ok = await handleContact(request(form), async mail => {
    assert.equal(mail.replyTo, form.email);
    return { data: { id: "test" }, error: null };
  });
  assert.deepEqual(await ok.json(), { success: true });
  for (const send of [
    async () => ({ data: null, error: { message: "private details" } }),
    async () => ({ data: null, error: null }),
    async () => { throw new Error("private details"); },
  ]) {
    const res = await handleContact(request(form), send);
    assert.equal(res.status, 502);
    assert.doesNotMatch(await res.text(), /success|private details/);
  }
});
