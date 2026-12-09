import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import clsx from "clsx";
import { useAuth } from "@/hooks/useAuth";
import { getErrorMessage } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import styles from "./Auth.module.scss";

export function Register() {
  useEffect(() => {
    document.title = "Create account — TradeMint";
  }, []);
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState("USER");
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: {
      firstname: "",
      lastname: "",
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const passwordValue = watch("password");

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const data = await registerUser({
        username: values.username.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        fullname: {
          firstname: values.firstname.trim(),
          lastname: values.lastname.trim(),
        },
        roles: role,
      });

      toast.success("Account created!");
      if (!data?.accessToken) {
        navigate("/login", { replace: true });
        return;
      }
      navigate(role === "SELLER" ? "/seller" : "/", { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err);
      if (err.response?.status === 409) {
        const field = msg.toLowerCase().includes("username") ? "username" : "email";
        setError(field, { message: msg });
      } else {
        toast.error(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>Create account</h1>
        <p className={styles.subtitle}>Join TradeMint as a buyer or seller</p>

        <div className={styles.roleToggle} role="group" aria-label="Account role">
          <button
            type="button"
            className={clsx(styles.roleBtn, role === "USER" && styles.roleBtnActive)}
            aria-pressed={role === "USER"}
            onClick={() => setRole("USER")}
          >
            Buyer
          </button>
          <button
            type="button"
            className={clsx(styles.roleBtn, role === "SELLER" && styles.roleBtnActive)}
            aria-pressed={role === "SELLER"}
            onClick={() => setRole("SELLER")}
          >
            Seller
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className={styles.row}>
            <Input
              label="First name"
              autoComplete="given-name"
              placeholder="Aarav"
              error={errors.firstname?.message}
              {...register("firstname", { required: "First name is required" })}
            />
            <Input
              label="Last name"
              autoComplete="family-name"
              placeholder="Sharma"
              error={errors.lastname?.message}
              {...register("lastname", { required: "Last name is required" })}
            />
          </div>

          <Input
            label="Username"
            autoComplete="username"
            placeholder="aarav_sharma"
            error={errors.username?.message}
            {...register("username", {
              required: "Username is required",
              minLength: {
                value: 3,
                message: "Username must be at least 3 characters",
              },
            })}
          />

          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/,
                message: "Enter a valid email address",
              },
            })}
          />

          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            error={errors.password?.message}
            {...register("password", {
              required: "Password is required",
              minLength: {
                value: 8,
                message: "Password must be at least 8 characters",
              },
            })}
          />

          <Input
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter password"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword", {
              required: "Please confirm your password",
              validate: (v) => v === passwordValue || "Passwords do not match",
            })}
          />

          <Button type="submit" loading={submitting}>
            Create {role === "SELLER" ? "Seller" : "Buyer"} Account
          </Button>
        </form>

        <p className={styles.footer}>
          Already have an account?{" "}
          <Link to="/login" className={styles.link}>
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
}
