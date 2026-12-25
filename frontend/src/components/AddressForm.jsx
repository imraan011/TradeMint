import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { api } from "../api";
import { Problem } from "./bits";

const FIELDS = [["street", "Street"], ["city", "City"], ["state", "State"], ["pincode", "PIN code"], ["country", "Country"], ["phone", "Phone"]];
const BLANK = { street: "", city: "", state: "", pincode: "", country: "India", phone: "" };

export default function AddressForm({ onSaved }) {
  const [form, setForm] = useState(BLANK);
  const [problem, setProblem] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    try {
      const r = await api("/auth/users/me/addresses", { method: "POST", body: form });
      setForm(BLANK);
      setProblem("");
      onSaved(r.data.address);
    } catch (err) {
      setProblem(err.message);
    }
  };
  return (
    <form className="form form--two" onSubmit={submit}>
      {FIELDS.map(([key, label]) => (
        <TextInput key={key} label={label} value={form[key]} onChange={(v) => setForm({ ...form, [key]: v })} />
      ))}
      <Problem message={problem} />
      <Button type="submit" label="Save address" />
    </form>
  );
}
