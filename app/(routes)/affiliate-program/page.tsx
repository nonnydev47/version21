
import HeroAnimated from "./components/hero-animated";
import { AffiliateDashboardPro } from "./components/dashboard";
import { createClient } from "@/utils/supabase/server";
import { getUserCached } from "@/lib/server/getUserCached";
import { getAffiliateUserCached } from "@/lib/server/getAffiliateUserCached";
import DashboardClient from "./components/dashboard-client";

export default async function AffiliatePage() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser()

    // Not signed in → NO DASHBOARD
    if (!user) {
        return (
            <div className="w-full bg-background max-w-7xl mx-auto rounded-2xl mb-2">
                <HeroAnimated />
            </div>
        );
    }

    const rootUser = user
        ? await getUserCached(user.id)
        : null

    if (!rootUser) {
        return (
            <div className="w-full bg-background max-w-7xl mx-auto rounded-2xl mb-2">
                <HeroAnimated />
            </div>
        );
    }

    const userAffiliateDetails = await getAffiliateUserCached(rootUser.id);
    const isAffiliate = userAffiliateDetails?.isAffiliateParent ?? false;

    return (
        <div className="w-full bg-background max-w-7xl mx-auto rounded-2xl pb-8">
            <HeroAnimated isAffiliate={isAffiliate} />

            {isAffiliate ? (
                <DashboardClient>
                    <AffiliateDashboardPro />
                </DashboardClient>
            ) : (
                <p className="text-center text-muted-foreground mt-6">
                    You are not part of the affiliate program yet.
                </p>
            )}
        </div>
    );
}