import { useState } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import { Button } from "@astryxdesign/core/Button";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { TextInput } from "@astryxdesign/core/TextInput";
import { useStore } from "../store";
import { Problem } from "../components/bits";

export default function Auth() {
  const [params] = useSearchParams();
  const wantsSeller = params.get("role") === "seller";
  const { user, login, register } = useStore();
  const from = useLocation().state?.from;
  const [mode, setMode] = useState(wantsSeller ? "register" : "login");
  const [role, setRole] = useState(wantsSeller ? "SELLER" : "USER");
  const [form, setForm] = useState({ firstname: "", lastname: "", username: "", email: "", password: "" });
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={user.roles === "SELLER" ? "/seller" : from ?? "/shop"} replace />;

  const field = (key, label, type = "text", autoComplete) => (
    <TextInput label={label} type={type} autoComplete={autoComplete} value={form[key]} onChange={(v) => setForm({ ...form, [key]: v })} />
  );

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setProblem("");
    try {
      const { firstname, lastname, username, email, password } = form;
      if (mode === "login") await login({ email, password });
      else await register({ username, email, password, fullname: { firstname, lastname }, roles: role });
    } catch (err) {
      setProblem(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="desk page-fill">
      <form className="stock sheet" onSubmit={submit}>
        <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <SegmentedControl label="Log in or register" value={mode} onChange={setMode}>
          <SegmentedControlItem value="login" label="Log in" />
          <SegmentedControlItem value="register" label="Register" />
        </SegmentedControl>
        {mode === "register" && (
          <>
            <SegmentedControl label="Account type" value={role} onChange={setRole}>
              <SegmentedControlItem value="USER" label="I want to buy" />
              <SegmentedControlItem value="SELLER" label="I want to sell" />
            </SegmentedControl>
            {field("firstname", "First name", "text", "given-name")}
            {field("lastname", "Last name", "text", "family-name")}
            {field("username", "Username", "text", "username")}
          </>
        )}
        {field("email", "Email", "email", "email")}
        {field("password", "Password", "password", mode === "login" ? "current-password" : "new-password")}
        <Problem message={problem} />
        <Button type="submit" variant="primary" size="lg" isLoading={busy} label={mode === "login" ? "Log in" : "Create account"} />
      </form>
    </div>
  );
}
