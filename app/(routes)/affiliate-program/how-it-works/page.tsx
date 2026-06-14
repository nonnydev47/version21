import { createClient } from "@/utils/supabase/server";
import AffiliateHowItWorksClientPage from "./components/client-page"
import { getAffiliateUserCached } from "@/lib/server/getAffiliateUserCached";

const AffiliateHowItWorksPage = async () => {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser()

    let isAffiliate = false;
    let userDetails = null;

    if (user) {
        userDetails = await getAffiliateUserCached(user?.id);
        isAffiliate = userDetails?.isAffiliateParent ?? false;
    }

    return (
        <div>
            <AffiliateHowItWorksClientPage isAffiliate={isAffiliate} />
        </div>
    );
}

export default AffiliateHowItWorksPage