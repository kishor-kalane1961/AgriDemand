import { useI18n } from '../../i18n/locale'
import { MapPin, Sprout, UserRound } from 'lucide-react'
import { Badge } from '../../components/common/Badge'
import { fieldClass, FormField } from '../../components/common/PublicForm'
import { ProfileEditor, ProfileSection } from '../../components/shared/ProfileEditor'
import { getMyFarmerProfile, updateMyFarmerProfile } from '../../services/farmerProfileService'

const soilTypes = ['Black Soil (Regur)', 'Alluvial Soil', 'Red & Yellow Soil', 'Laterite', 'Clayey Loam']
const irrigationTypes = ['Drip Irrigation', 'Canal', 'Borewell', 'Rainfed']

function ProfileSelect({ label, name, value, choices }: { label: string; name: string; value: string | null; choices: string[] }) {
  const { t } = useI18n()
  const options = value && !choices.includes(value) ? [...choices, value] : choices
  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-semibold text-slate-700">{t(label)}</span>
      <select name={name} defaultValue={value ?? ''} className={fieldClass}>
        <option value="">{t("Not specified")}</option>
        {options.map((option) => <option key={option} value={option}>{t(option)}</option>)}
      </select>
    </label>
  )
}

function saveFarmerProfile(fields: FormData) {
  const read = (name: string) => String(fields.get(name) ?? '').trim()
  return updateMyFarmerProfile({
    fullName: read('fullName'), mobileNumber: read('mobileNumber') || null,
    residentialAddress: read('residentialAddress'), village: read('village'),
    district: read('district'), state: read('state'), landholdingAcres: Number(read('landholdingAcres')),
    soilClassification: read('soilClassification') || null, irrigationType: read('irrigationType') || null,
  })
}

export default function FarmerProfile() {
  const { t } = useI18n()
  return (
    <ProfileEditor
      label={t("Farmer profile")}
      load={getMyFarmerProfile}
      save={saveFarmerProfile}
      header={(profile) => ({
        name: profile.fullName,
        avatar: profile.fullName.trim().slice(0, 2).toUpperCase(),
        badge: <Badge variant="success">{t("Farmer")}</Badge>,
        location: [profile.village, profile.district, profile.state].join(', '),
      })}
      fields={(profile) => (
        <>
          <ProfileSection title={t("Personal Information")} icon={<UserRound size={16} className="text-emerald-700" />}>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label={t("Full name")} name="fullName" defaultValue={profile.fullName} maxLength={100} required />
              <FormField label={t("Mobile number")} name="mobileNumber" type="tel" defaultValue={profile.mobileNumber ?? ''} pattern="\+?(?:[ ]*[0-9]){10,15}" maxLength={20} />
              <FormField label={t("Registered email")} type="email" value={profile.email} disabled readOnly />
            </div>
          </ProfileSection>
          <ProfileSection title={t("Agricultural Landholding")} icon={<Sprout size={16} className="text-emerald-700" />}>
            <div className="grid gap-4 sm:grid-cols-3">
              <FormField label={t("Landholding (acres)")} name="landholdingAcres" type="number" min="0" step="any" defaultValue={profile.landholdingAcres} required />
              <ProfileSelect label={t("Soil type")} name="soilClassification" value={profile.soilClassification} choices={soilTypes} />
              <ProfileSelect label={t("Irrigation setup")} name="irrigationType" value={profile.irrigationType} choices={irrigationTypes} />
            </div>
          </ProfileSection>
          <ProfileSection title={t("Residential Address")} icon={<MapPin size={16} className="text-emerald-700" />}>
            <FormField label={t("Residential address")} name="residentialAddress" defaultValue={profile.residentialAddress} maxLength={255} required />
            <div className="grid gap-4 sm:grid-cols-3">
              <FormField label={t("Village or city")} name="village" defaultValue={profile.village} maxLength={100} required />
              <FormField label={t("District")} name="district" defaultValue={profile.district} maxLength={100} required />
              <FormField label={t("State")} name="state" defaultValue={profile.state} maxLength={100} required />
            </div>
          </ProfileSection>
        </>
      )}
    />
  )
}
