import { Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'
import { useI18n } from '../../i18n/locale'
import { passwordStrengthMessage } from '../../services/authService'
import { fieldClass } from './PublicForm'

export function PasswordField({ label, name, current = false }: { label: string; name: string; current?: boolean }) {
  const { t } = useI18n()
  const id = useId()
  const [visible, setVisible] = useState(false)
  return <div className="space-y-1.5">
    <label htmlFor={id} className="ui-field-label block">{t(label)}</label>
    <div className="relative">
      <input id={id} name={name} type={visible ? 'text' : 'password'} className={fieldClass + ' pr-12'}
        autoComplete={current ? 'current-password' : 'new-password'} maxLength={current ? 255 : 72} required />
      <button type="button" className="absolute inset-y-0 right-2 px-2 text-slate-500"
        aria-label={t(visible ? 'Hide password' : 'Show password') + ' (' + t(label) + ')'}
        onClick={() => setVisible(value => !value)}>
        {visible ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
      </button>
    </div>
  </div>
}

export function NewPasswordFields() {
  const { t } = useI18n()
  return <>
    <PasswordField label="New password" name="password" />
    <PasswordField label="Confirm new password" name="confirmPassword" />
    <p className="text-sm text-slate-600">{t(passwordStrengthMessage)}</p>
  </>
}
