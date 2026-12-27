import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLocationDot, faTag, faWallet } from "@fortawesome/free-solid-svg-icons";
import { useRouter } from "next/router";
import Link from "next/link";
import Button from "@/components/Button";
import { AspectRatio, Image, Tooltip } from "@mantine/core";
import { useTranslation } from "react-i18next";

interface TalentaCardProps {
  slug?: string;
  title?: string;
  bannerImg?: string | null;
  avatarImg?: string | null;
  location?: string;
  category?: string;
  salaryLabel?: string;
  isAvailable?: boolean;
  isVerified?: boolean;
}

const BANNER_PLACEHOLDER = "https://placehold.co/1062x365?text=No+Photo";
const AVATAR_PLACEHOLDER = "https://placehold.co/400x400?text=No+Photo";

const TalentaCard = ({ slug, title, bannerImg, avatarImg, location, category, salaryLabel, isAvailable, isVerified }: TalentaCardProps) => {
  const router = useRouter();
  const { t } = useTranslation();
  const href = slug ? `/dashboard/talenta/${slug}` : "#";

  return (
    <div className="relative max-w-full min-w-full lg:min-w-60 w-full bg-white rounded-xl shadow-md mx-1 md:mx-0 border border-primary-light-200">
      <Link href={href}>
        <div className="absolute right-0 top-0 p-3 z-20">
          <div className="bg-light-grey text-dark py-1 px-3 rounded-full shadow-sm">
            <p className="text-xs">{isAvailable ? t("talenta.available") : t("talenta.notAvailable")}</p>
          </div>
        </div>
        <AspectRatio ratio={1062 / 365}>
          <Image className="!rounded-t-xl" src={bannerImg || BANNER_PLACEHOLDER} fallbackSrc={BANNER_PLACEHOLDER} alt="Banner" />
        </AspectRatio>
      </Link>

      {/* Foto profil overlap banner + nama */}
      <div className="flex items-end gap-3 px-3 -mt-10 relative z-10">
        <Image
          src={avatarImg || AVATAR_PLACEHOLDER}
          fallbackSrc={AVATAR_PLACEHOLDER}
          alt="Foto profil"
          w={80}
          h={80}
          fit="cover"
          radius="50%"
          className="shrink-0 border-4 border-white shadow-md bg-white"
        />
        <Link href={href} className="flex-1 min-w-0 mb-1">
          <h5 className="text-lg font-semibold tracking-tight text-dark truncate flex items-center">
            <span className="truncate">{title || "-"}</span>
            {isVerified && (
              <Tooltip label={t("talenta.verified")} withArrow position="top">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#1DA1F2" className="w-4 h-4 ml-2 shrink-0 cursor-pointer">
                  <path d="M22 12l-2-2 1-3-3-1-1-3-3 1-2-2-2 2-3-1-1 3-3 1 1 3-2 2 2 2-1 3 3 1 1 3 3-1 2 2 2-2 3 1 1-3 3-1-1-3 2-2zM10 15l-3-3 1.4-1.4L10 12.2l5.6-5.6L17 8l-7 7z" />
                </svg>
              </Tooltip>
            )}
          </h5>
        </Link>
      </div>

      <div className="p-3">
        <p className="text-grey text-sm mb-1">{t("talenta.mainCategory")}</p>
        <p className="mb-3 font-normal text-sm">
          <FontAwesomeIcon icon={faTag} className="mr-2 text-grey" />
          <span className="text-dark">{category || "-"}</span>
        </p>

        <p className="text-grey text-sm mb-1">{t("talenta.location")}</p>
        <p className="mb-3 font-normal text-sm">
          <FontAwesomeIcon icon={faLocationDot} className="mr-2 text-grey" />
          <span className="text-grey">{location || "-"}</span>
        </p>

        <p className="text-grey text-sm mb-1">{t("talenta.salaryExpectation")}</p>
        <p className="font-normal text-sm">
          <FontAwesomeIcon icon={faWallet} className="mr-2 text-grey" />
          <span className="text-dark">{salaryLabel || "-"}</span>
        </p>
      </div>

      <div className="border-t-1.5 border-dashed border-primary-light-200 grid grid-cols-2 justify-items-center w-full p-3 gap-x-2">
        <Button
          label={t("talenta.viewProfile")}
          color="primary"
          fullWidth
          className="mb-2 text-xs"
          disabled={!slug}
          onClick={() => router.push(`/dashboard/talenta/${slug}`)}
        />
        <Button
          label={t("talenta.editProfile")}
          color="secondary"
          fullWidth
          className="mb-2 text-xs"
          disabled={!slug}
          onClick={() => router.push(`/dashboard/talenta/${slug}?edit=1`)}
        />
      </div>
    </div>
  );
};

export default TalentaCard;
