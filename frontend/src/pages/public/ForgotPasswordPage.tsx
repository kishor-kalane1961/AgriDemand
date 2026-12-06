import { useI18n } from '../../i18n/locale'
import { LockKeyhole } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PublicForm } from '../../components/common/PublicForm'

export function ForgotPasswordPage() {
  const { t } = useI18n()
  return (
    <PublicForm title={t("Password Recovery")} description={t("Get help accessing your AgriDemand account.")} icon={<LockKeyhole size={24} />} backTo="/login" backLabel={t("Back to sign in")}>
      <p className="text-sm leading-relaxed text-slate-600">{t("Email password recovery is currently unavailable. Use the contact form to ask support for help accessing your account.")}</p>
      <Link to="/contact" className="mt-4 inline-flex rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">{t("Contact support")}</Link>
    </PublicForm>
  )
}
