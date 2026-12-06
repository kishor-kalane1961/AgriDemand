import { useI18n } from '../../i18n/locale'
import { MapPin, ShieldCheck, Store } from 'lucide-react'
import { FormField } from '../../components/common/PublicForm'
import { VerificationBadge } from '../../components/common/VerificationBadge'
import { ProfileEditor, ProfileSection } from '../../components/shared/ProfileEditor'
import { getShopProfile, updateShopProfile } from '../../services/shopProfileService'

function saveShopProfile(fields: FormData) {
  const read = (name: string) => String(fields.get(name) ?? '').trim()
  return updateShopProfile({
    fullName: read('fullName'), mobileNumber: read('mobileNumber') || null, shopName: read('shopName'),
    shopAddress: read('shopAddress'), city: read('city'), district: read('district'), state: read('state'),
    dealerLicenseNumber: read('dealerLicenseNumber'), gstin: read('gstin') || null,
  })
}

export default function ShopOwnerProfile() {
  const { t } = useI18n()
  return (
    <ProfileEditor
      label={t("Shop profile")}
      shop
      load={getShopProfile}
      save={saveShopProfile}
      header={(profile) => ({
        name: profile.shopName,
        avatar: <Store size={28} />,
        badge: <VerificationBadge status={profile.verificationStatus} />,
        location: [profile.shopAddress, profile.city, profile.district, profile.state].join(', '),
        notice: profile.verificationStatus === 'REJECTED' ? profile.verificationNotes : null,
      })}
      fields={(profile) => (
        <>
          <ProfileSection title={t("Dealer Enterprise Details")} icon={<ShieldCheck size={16} className="text-amber-700" />}>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label={t("Official shop name")} name="shopName" defaultValue={profile.shopName} maxLength={150} required />
              <FormField label={t("Proprietor or managing partner")} name="fullName" defaultValue={profile.fullName} maxLength={100} required />
              <FormField label={t("Dealer license number")} name="dealerLicenseNumber" defaultValue={profile.dealerLicenseNumber} maxLength={100} required />
              <FormField label={t("GSTIN (optional)")} name="gstin" defaultValue={profile.gstin ?? ''} pattern="[0-9A-Za-z]{15}" maxLength={15} />
              <FormField label={t("Business mobile")} name="mobileNumber" type="tel" defaultValue={profile.mobileNumber ?? ''} pattern="\+?(?:[ ]*[0-9]){10,15}" maxLength={20} />
              <FormField label={t("Registered email")} type="email" value={profile.email} disabled readOnly />
            </div>
          </ProfileSection>
          <ProfileSection title={t("Shop Address & Market Location")} icon={<MapPin size={16} className="text-amber-700" />}>
            <FormField label={t("Shop address")} name="shopAddress" defaultValue={profile.shopAddress} maxLength={255} required />
            <div className="grid gap-4 sm:grid-cols-3">
              <FormField label={t("City or taluka")} name="city" defaultValue={profile.city} maxLength={100} required />
              <FormField label={t("District")} name="district" defaultValue={profile.district} maxLength={100} required />
              <FormField label={t("State")} name="state" defaultValue={profile.state} maxLength={100} required />
            </div>
          </ProfileSection>
        </>
      )}
    />
  )
}
