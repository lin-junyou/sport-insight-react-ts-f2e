import { useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { api, apiErrorMessage } from "@/lib/api"
import { useSiteSettings } from "@/lib/queries"
import { useAuth } from "@/store/auth"
import logo from "@/assets/sport-insight-logo.png"
import type { AuthResponse } from "@/lib/types"

interface FormValues {
  displayName: string
  email: string
  password: string
}

export function RegisterPage() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const setAuth = useAuth((s) => s.setAuth)
  const [loading, setLoading] = useState(false)
  const { data: settings } = useSiteSettings()
  const registrationClosed = settings ? !settings.registrationOpen : false

  const schema = useMemo(
    () =>
      z.object({
        displayName: z.string().min(1, t("auth.displayNameRequired")).max(100),
        email: z.string().email(t("auth.invalidEmail")),
        password: z.string().min(6, t("auth.passwordMin")),
      }),
    [t]
  )

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const onSubmit = async (values: FormValues) => {
    setLoading(true)
    try {
      const res = await api.post<AuthResponse>("/auth/register", values)
      setAuth(res.data)
      toast.success(t("auth.accountCreated"))
      navigate("/", { replace: true })
    } catch (err) {
      toast.error(apiErrorMessage(err, t("auth.registrationFailed")))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4">
      <Card>
        <CardHeader className="text-center">
          <img src={logo} alt={t("brand")} className="mx-auto mb-2 size-16 object-contain" />
          <CardTitle className="text-2xl">{t("auth.createAccount")}</CardTitle>
          <CardDescription>{t("auth.joinCommunity")}</CardDescription>
        </CardHeader>
        <CardContent>
          {registrationClosed ? (
            <p className="py-4 text-center text-sm text-muted-foreground">
              {t("auth.registrationClosed")}
            </p>
          ) : (
            <>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="displayName">{t("auth.displayName")}</Label>
                  <Input id="displayName" {...register("displayName")} />
                  {errors.displayName && (
                    <p className="text-sm text-destructive">{errors.displayName.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">{t("auth.email")}</Label>
                  <Input id="email" type="email" {...register("email")} />
                  {errors.email && (
                    <p className="text-sm text-destructive">{errors.email.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">{t("auth.password")}</Label>
                  <Input id="password" type="password" {...register("password")} />
                  {errors.password && (
                    <p className="text-sm text-destructive">{errors.password.message}</p>
                  )}
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? t("auth.creating") : t("auth.createAccount")}
                </Button>
              </form>
              <p className="mt-4 text-center text-sm text-muted-foreground">
                {t("auth.alreadyHaveAccount")}{" "}
                <Link to="/login" className="text-primary hover:underline">
                  {t("nav.signIn")}
                </Link>
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
