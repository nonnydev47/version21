
```
marketblack
├─ .env
├─ .env.local
├─ app
│  ├─ (auth)
│  │  ├─ layout.tsx
│  │  ├─ sign-in
│  │  │  └─ [[...sign-in]]
│  │  │     └─ page.tsx
│  │  └─ sign-up
│  │     └─ [[...sign-up]]
│  │        └─ page.tsx
│  ├─ (routes)
│  │  ├─ about-us
│  │  │  ├─ layout.tsx
│  │  │  ├─ page.tsx
│  │  │  └─ _lib
│  │  │     └─ data.ts
│  │  ├─ affiliate-program
│  │  │  ├─ components
│  │  │  │  ├─ dashboard-client.tsx
│  │  │  │  ├─ dashboard.tsx
│  │  │  │  └─ hero-animated.tsx
│  │  │  ├─ how-it-works
│  │  │  │  ├─ components
│  │  │  │  │  ├─ affiliate-multi-step.tsx
│  │  │  │  │  └─ client-page.tsx
│  │  │  │  └─ page.tsx
│  │  │  ├─ layout.tsx
│  │  │  └─ page.tsx
│  │  ├─ checkout
│  │  │  ├─ failed
│  │  │  │  └─ page.tsx
│  │  │  └─ success
│  │  │     └─ page.tsx
│  │  ├─ circles
│  │  │  ├─ checkout
│  │  │  │  ├─ checkoutClient.tsx
│  │  │  │  ├─ checkoutError.tsx
│  │  │  │  ├─ checkoutFooter.tsx
│  │  │  │  ├─ layout.tsx
│  │  │  │  └─ page.tsx
│  │  │  ├─ contents
│  │  │  │  ├─ page.tsx
│  │  │  │  └─ [slug]
│  │  │  │     ├─ loading.tsx
│  │  │  │     ├─ page.tsx
│  │  │  │     └─ _components
│  │  │  │        ├─ commentItem.tsx
│  │  │  │        ├─ content-description.tsx
│  │  │  │        ├─ content-page-client.tsx
│  │  │  │        ├─ expendable.tsx
│  │  │  │        └─ product-details-sheet.tsx
│  │  │  ├─ create
│  │  │  │  └─ page.tsx
│  │  │  ├─ layout.tsx
│  │  │  ├─ leaderboard
│  │  │  │  ├─ page.tsx
│  │  │  │  └─ _components
│  │  │  │     └─ vendorRanking.tsx
│  │  │  ├─ messages
│  │  │  │  ├─ components
│  │  │  │  │  ├─ autoGrowingTextArea.tsx
│  │  │  │  │  ├─ convo-dialogue.tsx
│  │  │  │  │  ├─ createMessageBtn.tsx
│  │  │  │  │  ├─ individual-message-component.tsx
│  │  │  │  │  ├─ mark-as-read.tsx
│  │  │  │  │  ├─ message-component.tsx
│  │  │  │  │  ├─ messageClient.tsx
│  │  │  │  │  └─ searchButton.tsx
│  │  │  │  ├─ page.tsx
│  │  │  │  └─ [messageId]
│  │  │  │     └─ page.tsx
│  │  │  ├─ notifications
│  │  │  │  ├─ page.tsx
│  │  │  │  └─ _components
│  │  │  │     ├─ notification-detail.tsx
│  │  │  │     └─ notificationClient.tsx
│  │  │  ├─ page.tsx
│  │  │  ├─ product
│  │  │  │  ├─ page.tsx
│  │  │  │  └─ [productId]
│  │  │  │     ├─ components
│  │  │  │     │  └─ product-client.tsx
│  │  │  │     └─ page.tsx
│  │  │  ├─ profile
│  │  │  │  ├─ page.tsx
│  │  │  │  └─ [username]
│  │  │  │     ├─ page.tsx
│  │  │  │     └─ _components
│  │  │  │        ├─ earnings.txt
│  │  │  │        ├─ editProfileModal.tsx
│  │  │  │        ├─ follow-button.tsx
│  │  │  │        ├─ hooks
│  │  │  │        │  └─ image-uploads.tsx
│  │  │  │        ├─ modals
│  │  │  │        │  ├─ avatar-modal.tsx
│  │  │  │        │  └─ banner-modal.tsx
│  │  │  │        ├─ pageClient.tsx
│  │  │  │        ├─ tab-section.tsx
│  │  │  │        └─ useHooks.tsx
│  │  │  ├─ tutorials
│  │  │  │  ├─ layout.tsx
│  │  │  │  ├─ page.tsx
│  │  │  │  └─ _components
│  │  │  │     └─ tutorial-client.tsx
│  │  │  └─ _components
│  │  │     ├─ circle-post-view.tsx
│  │  │     ├─ circles-content.tsx
│  │  │     ├─ circles-footer-sidebar.tsx
│  │  │     ├─ circles-inner-layout-provider.tsx
│  │  │     ├─ circles-loader.tsx
│  │  │     ├─ circles-main-nav.tsx
│  │  │     ├─ circles-post
│  │  │     │  └─ modals
│  │  │     │     ├─ buy-modal.tsx
│  │  │     │     ├─ create-upsell-modal.tsx
│  │  │     │     ├─ moderate-modal.tsx
│  │  │     │     ├─ resell-modal.tsx
│  │  │     │     ├─ resell-success-modal.tsx
│  │  │     │     ├─ untitled2.tsx
│  │  │     │     ├─ upsell-modal.tsx
│  │  │     │     ├─ upsell-success-modal.tsx
│  │  │     │     └─ user-bank-details-modal.tsx
│  │  │     ├─ circles-post.tsx
│  │  │     ├─ circles-sidebar.tsx
│  │  │     ├─ circles-stories.tsx
│  │  │     ├─ circles-web-nav.tsx
│  │  │     ├─ create-editor-modal.tsx
│  │  │     ├─ createModals
│  │  │     │  ├─ add-image-modal.tsx
│  │  │     │  ├─ add-product-modal.tsx
│  │  │     │  ├─ linksModal.tsx
│  │  │     │  ├─ location-modal.tsx
│  │  │     │  ├─ nav-store-modal.tsx
│  │  │     │  ├─ pallette-modal.tsx
│  │  │     │  ├─ poll-modal.tsx
│  │  │     │  ├─ pricing-modal.tsx
│  │  │     │  ├─ resource-pack-modal.tsx
│  │  │     │  ├─ schedule-pack-modal.tsx
│  │  │     │  ├─ store-success-modal.tsx
│  │  │     │  ├─ verification-modal.tsx
│  │  │     │  └─ verification-success-modal.tsx
│  │  │     ├─ createModalUI.tsx
│  │  │     ├─ editor-bottom-nav.tsx
│  │  │     ├─ emoji-popover.tsx
│  │  │     ├─ feed-context.tsx
│  │  │     ├─ hybrd-content-stats.tsx
│  │  │     ├─ hybrid-card.tsx
│  │  │     ├─ hybrid-option.tsx
│  │  │     ├─ hybrid-share-modal.tsx
│  │  │     ├─ items-left.tsx
│  │  │     ├─ mobile-search.tsx
│  │  │     ├─ post-modal.tsx
│  │  │     ├─ ratings-popover.tsx
│  │  │     ├─ resource-card.tsx
│  │  │     ├─ test-paystack.tsx
│  │  │     ├─ top-right-spinner.tsx
│  │  │     ├─ trending-vendors.tsx
│  │  │     ├─ Untitled-1.md
│  │  │     └─ username-modal.tsx
│  │  ├─ contact-us
│  │  │  ├─ layout.tsx
│  │  │  ├─ page.tsx
│  │  │  └─ _components
│  │  │     ├─ contact-us-client.tsx
│  │  │     └─ map-section.tsx
│  │  ├─ dashboard
│  │  │  ├─ analytics
│  │  │  │  ├─ page.tsx
│  │  │  │  └─ _components
│  │  │  │     ├─ analyticsClient.tsx
│  │  │  │     ├─ my-true-data.txt
│  │  │  │     └─ newData.txt
│  │  │  ├─ components
│  │  │  │  ├─ custom-calendar.tsx
│  │  │  │  ├─ daily-scheduler.tsx
│  │  │  │  ├─ dash-nav.tsx
│  │  │  │  ├─ dashboard-mobile-nav.tsx
│  │  │  │  ├─ dashboardProvider.tsx
│  │  │  │  ├─ noStoreModal.tsx
│  │  │  │  ├─ overview.tsx
│  │  │  │  ├─ page-title.tsx
│  │  │  │  ├─ task-modal.tsx
│  │  │  │  ├─ web-nav.tsx
│  │  │  │  └─ web-topNav.tsx
│  │  │  ├─ error.tsx
│  │  │  ├─ layout.tsx
│  │  │  ├─ messages
│  │  │  │  ├─ layout.tsx
│  │  │  │  ├─ loading.tsx
│  │  │  │  ├─ page.tsx
│  │  │  │  └─ _components
│  │  │  │     ├─ chatHeader.tsx
│  │  │  │     ├─ chatItem.tsx
│  │  │  │     ├─ chatList.tsx
│  │  │  │     ├─ chatWindow.tsx
│  │  │  │     ├─ messageBubble.tsx
│  │  │  │     ├─ messageInput.tsx
│  │  │  │     ├─ messageList.tsx
│  │  │  │     ├─ messages_overview.tsx
│  │  │  │     └─ typingIndicator.tsx
│  │  │  ├─ my-content
│  │  │  │  ├─ loading.tsx
│  │  │  │  ├─ page.tsx
│  │  │  │  ├─ [contentId]
│  │  │  │  │  ├─ page.tsx
│  │  │  │  │  └─ [components]
│  │  │  │  │     └─ content-form.tsx
│  │  │  │  └─ _components
│  │  │  │     ├─ columns.tsx
│  │  │  │     └─ contentPage.tsx
│  │  │  ├─ my-earnings
│  │  │  │  ├─ components
│  │  │  │  │  ├─ earningsApi.ts
│  │  │  │  │  ├─ earningsPageClient.tsx
│  │  │  │  │  ├─ placeholder-card.tsx
│  │  │  │  │  ├─ stats-card.tsx
│  │  │  │  │  ├─ top-stats.tsx
│  │  │  │  │  └─ transaction-table.tsx
│  │  │  │  └─ page.tsx
│  │  │  ├─ my-products
│  │  │  │  ├─ page.tsx
│  │  │  │  ├─ [productId]
│  │  │  │  │  ├─ page.tsx
│  │  │  │  │  └─ _components
│  │  │  │  │     ├─ edit-product.tsx
│  │  │  │  │     └─ productForm.tsx
│  │  │  │  └─ _components
│  │  │  │     ├─ cell-action.tsx
│  │  │  │     ├─ columns.tsx
│  │  │  │     └─ product-page-client.tsx
│  │  │  ├─ page.tsx
│  │  │  └─ scheduler
│  │  │     ├─ page.tsx
│  │  │     └─ _components
│  │  │        ├─ cell-action.tsx
│  │  │        ├─ columns.tsx
│  │  │        ├─ schedule-chart.tsx
│  │  │        ├─ schedule-events-table.tsx
│  │  │        ├─ scheduler-calender.tsx
│  │  │        └─ scheduler-client.tsx
│  │  ├─ helpline
│  │  │  ├─ layout.tsx
│  │  │  ├─ page.tsx
│  │  │  └─ _components
│  │  │     └─ help-page-content.tsx
│  │  ├─ layout.tsx
│  │  ├─ page.tsx
│  │  ├─ payment-status
│  │  │  └─ page.tsx
│  │  └─ products
│  │     ├─ layout.tsx
│  │     ├─ page.tsx
│  │     └─ _components
│  │        ├─ lib
│  │        │  └─ data.ts
│  │        ├─ product-card.tsx
│  │        └─ product-client.tsx
│  ├─ actions
│  │  ├─ (routes)
│  │  │  ├─ about-us
│  │  │  │  ├─ page.tsx
│  │  │  │  └─ _lib
│  │  │  │     └─ data.ts
│  │  │  └─ affiliate-program
│  │  │     └─ components
│  │  │        ├─ dashboard-client.tsx
│  │  │        ├─ dashboard.tsx
│  │  │        └─ hero-animated.tsx
│  │  ├─ createBuy.ts
│  │  ├─ createComment.ts
│  │  ├─ createContactMessage.ts
│  │  ├─ createContent.ts
│  │  ├─ createFlag.ts
│  │  ├─ createMessage.tsx
│  │  ├─ createPriceNegotiation.ts
│  │  ├─ createProduct.ts
│  │  ├─ createRating.ts
│  │  ├─ createReply.ts
│  │  ├─ createResell.ts
│  │  ├─ createScheduler.ts
│  │  ├─ createUpsell.ts
│  │  ├─ deleteProduct.ts
│  │  ├─ editProduct.ts
│  │  ├─ getContents.ts
│  │  ├─ paystack.ts
│  │  ├─ rateComment.ts
│  │  ├─ revalidateTag.ts
│  │  ├─ toggleCommentLike.ts
│  │  ├─ toggleLike.ts
│  │  ├─ updateProfile.ts
│  │  └─ updateResellPrice.ts
│  ├─ admin
│  │  ├─ contents
│  │  │  ├─ actions.ts
│  │  │  ├─ components
│  │  │  │  ├─ cell-action.tsx
│  │  │  │  ├─ client.tsx
│  │  │  │  ├─ clientActions.ts
│  │  │  │  ├─ columns.tsx
│  │  │  │  └─ page-client-wrapper.tsx
│  │  │  ├─ page.tsx
│  │  │  └─ [contentId]
│  │  │     ├─ components
│  │  │     │  └─ content-form.tsx
│  │  │     └─ page.tsx
│  │  ├─ layout.tsx
│  │  ├─ messages
│  │  │  ├─ actions.ts
│  │  │  ├─ components
│  │  │  │  ├─ cell-action.tsx
│  │  │  │  ├─ client.tsx
│  │  │  │  └─ columns.tsx
│  │  │  ├─ page.tsx
│  │  │  └─ [messageId]
│  │  │     ├─ page.tsx
│  │  │     └─ _components
│  │  │        └─ message-form.tsx
│  │  ├─ page.tsx
│  │  ├─ products
│  │  │  ├─ actions.ts
│  │  │  ├─ components
│  │  │  │  ├─ cell-action.tsx
│  │  │  │  ├─ client.tsx
│  │  │  │  ├─ clientActions.ts
│  │  │  │  └─ columns.tsx
│  │  │  ├─ page.tsx
│  │  │  └─ [productId]
│  │  │     ├─ components
│  │  │     │  └─ productForm.tsx
│  │  │     └─ page.tsx
│  │  ├─ users
│  │  │  ├─ actions.ts
│  │  │  ├─ components
│  │  │  │  ├─ cell-action.tsx
│  │  │  │  ├─ client.tsx
│  │  │  │  ├─ clientActions.ts
│  │  │  │  └─ columns.tsx
│  │  │  ├─ page.tsx
│  │  │  └─ [userId]
│  │  │     ├─ components
│  │  │     │  └─ user-form.tsx
│  │  │     └─ page.tsx
│  │  └─ _components
│  │     ├─ admin-navbar.tsx
│  │     └─ overview.tsx
│  ├─ api
│  │  ├─ admin
│  │  │  ├─ contents
│  │  │  │  ├─ create
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ delete
│  │  │  │  │  └─ route.ts
│  │  │  │  └─ update
│  │  │  │     └─ route.ts
│  │  │  ├─ products
│  │  │  │  ├─ create
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ delete
│  │  │  │  │  └─ route.ts
│  │  │  │  └─ update
│  │  │  │     └─ route.ts
│  │  │  └─ users
│  │  │     ├─ create
│  │  │     │  └─ route.ts
│  │  │     ├─ delete
│  │  │     │  └─ route.ts
│  │  │     └─ update
│  │  │        └─ route.ts
│  │  ├─ affiliate
│  │  │  ├─ apply
│  │  │  │  └─ route.ts
│  │  │  ├─ me
│  │  │  │  └─ route.ts
│  │  │  └─ program
│  │  │     └─ route.ts
│  │  ├─ calender
│  │  │  └─ meta
│  │  │     └─ route.ts
│  │  ├─ checkout
│  │  │  ├─ accept-price
│  │  │  │  └─ route.ts
│  │  │  ├─ adjust-price
│  │  │  │  └─ route.ts
│  │  │  ├─ cancel-price-request
│  │  │  │  └─ route.ts
│  │  │  ├─ get-negotiations
│  │  │  │  └─ route.ts
│  │  │  ├─ get-payment-status
│  │  │  │  └─ route.ts
│  │  │  ├─ get-price-requests
│  │  │  │  └─ route.ts
│  │  │  ├─ getMessages
│  │  │  │  └─ route.ts
│  │  │  ├─ getResell
│  │  │  │  └─ route.ts
│  │  │  ├─ release-funds
│  │  │  │  └─ route.ts
│  │  │  ├─ report-issue
│  │  │  │  └─ route.ts
│  │  │  ├─ sendImage
│  │  │  │  └─ route.ts
│  │  │  ├─ sendMessage
│  │  │  │  └─ route.ts
│  │  │  └─ update-resell-price
│  │  │     └─ route.ts
│  │  ├─ circles
│  │  │  ├─ basic-details
│  │  │  │  └─ route.ts
│  │  │  ├─ content
│  │  │  │  ├─ route.ts
│  │  │  │  └─ stats
│  │  │  │     ├─ batch
│  │  │  │     │  └─ route.ts
│  │  │  │     └─ route.ts
│  │  │  ├─ interactions
│  │  │  │  └─ view
│  │  │  │     └─ route.ts
│  │  │  ├─ merged-feed
│  │  │  │  └─ route.ts
│  │  │  ├─ private-feed
│  │  │  │  └─ route.ts
│  │  │  ├─ public-feed
│  │  │  │  └─ route.ts
│  │  │  └─ toggle-like
│  │  │     └─ route.ts
│  │  ├─ collections
│  │  │  └─ route.ts
│  │  ├─ comments
│  │  │  └─ route.ts
│  │  ├─ contact-us
│  │  │  └─ route.ts
│  │  ├─ content
│  │  │  ├─ create
│  │  │  │  └─ route.ts
│  │  │  └─ [id]
│  │  │     └─ route.ts
│  │  ├─ create-buy
│  │  │  └─ route.ts
│  │  ├─ create-chat-room
│  │  │  └─ route.ts
│  │  ├─ create-free-store
│  │  │  └─ route.ts
│  │  ├─ create-product
│  │  │  └─ route.ts
│  │  ├─ cron
│  │  │  └─ process-splits
│  │  │     └─ route.ts
│  │  ├─ cron-jobs
│  │  │  └─ execute-scheduler.tsx
│  │  ├─ dashboard
│  │  │  └─ stats
│  │  │     └─ route.ts
│  │  ├─ didit
│  │  │  ├─ callback
│  │  │  │  └─ route.ts
│  │  │  ├─ start
│  │  │  │  └─ route.ts
│  │  │  ├─ status
│  │  │  │  └─ route.ts
│  │  │  └─ webhook
│  │  │     └─ route.ts
│  │  ├─ earnings
│  │  │  └─ overview
│  │  │     └─ route.ts
│  │  ├─ follow-user
│  │  │  └─ route.ts
│  │  ├─ front-end
│  │  │  ├─ circles-footer
│  │  │  │  └─ user-details
│  │  │  │     └─ route.ts
│  │  │  ├─ comments
│  │  │  │  └─ create
│  │  │  │     └─ route.ts
│  │  │  └─ contents
│  │  │     ├─ create
│  │  │     │  └─ route.ts
│  │  │     └─ route.ts
│  │  ├─ link-referral
│  │  │  └─ route.ts
│  │  ├─ mark-user-not-new
│  │  │  └─ route.ts
│  │  ├─ mark-verification
│  │  │  ├─ route.ts
│  │  │  └─ seen-modal
│  │  │     └─ route.ts
│  │  ├─ messages
│  │  │  ├─ conversation
│  │  │  │  └─ route.ts
│  │  │  ├─ home
│  │  │  │  └─ route.ts
│  │  │  ├─ mark-all-read
│  │  │  │  └─ route.ts
│  │  │  ├─ mark-read
│  │  │  │  └─ route.ts
│  │  │  ├─ route.ts
│  │  │  └─ send
│  │  │     └─ route.ts
│  │  ├─ notifications
│  │  │  ├─ mark-read
│  │  │  │  └─ route.ts
│  │  │  └─ route.ts
│  │  ├─ paystack
│  │  │  ├─ banks
│  │  │  │  └─ route.ts
│  │  │  ├─ buy
│  │  │  │  └─ initiate
│  │  │  │     └─ route.ts
│  │  │  ├─ callback
│  │  │  │  └─ route.ts
│  │  │  ├─ create-recipient
│  │  │  │  └─ route.ts
│  │  │  ├─ initiate
│  │  │  │  └─ route.ts
│  │  │  ├─ initiate-direct
│  │  │  │  └─ route.ts
│  │  │  ├─ resell
│  │  │  │  └─ initiate
│  │  │  │     └─ route.ts
│  │  │  ├─ verify-account
│  │  │  │  └─ route.ts
│  │  │  └─ webhook
│  │  │     └─ route.ts
│  │  ├─ polls
│  │  │  └─ [pollId]
│  │  │     └─ vote
│  │  │        └─ route.ts
│  │  ├─ profile
│  │  │  ├─ edit-basic-details
│  │  │  │  └─ route.ts
│  │  │  ├─ followers-count
│  │  │  │  └─ route.ts
│  │  │  ├─ save-settings
│  │  │  │  └─ route.ts
│  │  │  ├─ set-avatar-image
│  │  │  │  └─ route.ts
│  │  │  ├─ set-banner-image
│  │  │  │  └─ route.ts
│  │  │  └─ stats
│  │  │     └─ route.ts
│  │  ├─ revalidate
│  │  │  ├─ avatar
│  │  │  │  └─ route.ts
│  │  │  └─ route.ts
│  │  ├─ scheduler
│  │  │  ├─ create
│  │  │  │  └─ route.ts
│  │  │  └─ daily
│  │  │     └─ route.ts
│  │  ├─ set-refcode
│  │  │  └─ route.ts
│  │  ├─ set-referral
│  │  │  └─ route.ts
│  │  ├─ tasks
│  │  │  ├─ daily
│  │  │  │  └─ route.ts
│  │  │  └─ route.ts
│  │  ├─ top-contents
│  │  │  └─ route.ts
│  │  ├─ top-vendors
│  │  │  └─ route.ts
│  │  ├─ track-referral
│  │  │  └─ route.ts
│  │  ├─ unfollow-user
│  │  │  └─ route.ts
│  │  ├─ user-avatar
│  │  │  └─ route.ts
│  │  ├─ users
│  │  │  ├─ free-store-check
│  │  │  │  └─ route.ts
│  │  │  ├─ mark-store-modal-seen
│  │  │  │  └─ route.tsx
│  │  │  ├─ mark-verified-modal-seen
│  │  │  │  └─ route.ts
│  │  │  ├─ me
│  │  │  │  ├─ basic-products
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ getUserDbId
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ notif-count
│  │  │  │  │  └─ route.ts
│  │  │  │  └─ route.ts
│  │  │  └─ search
│  │  │     └─ route.ts
│  │  └─ webhooks
│  │     └─ clerk
│  │        └─ route.ts
│  ├─ contexts
│  │  ├─ app-root.tsx
│  │  ├─ auth-modal-context.tsx
│  │  └─ ContentStatsContext.tsx
│  ├─ error.tsx
│  ├─ fetchActions
│  │  ├─ check-username.ts
│  │  ├─ getAcceptedConnections.ts
│  │  ├─ getAnalytics.ts
│  │  ├─ getBasicUser.ts
│  │  ├─ getBasicUserClient.tsx
│  │  ├─ getConnections.ts
│  │  ├─ getContent.ts
│  │  ├─ getContents.ts
│  │  ├─ getIndividualMessages.ts
│  │  ├─ getMessages.ts
│  │  ├─ getPrivateFeed.ts
│  │  ├─ getProduct.ts
│  │  ├─ getProducts.ts
│  │  ├─ getPublicFeed.ts
│  │  ├─ getResell.ts
│  │  ├─ getUpsell.ts
│  │  ├─ getUser.ts
│  │  ├─ getUserCollections.ts
│  │  ├─ getUserDetailsByUsername.ts
│  │  ├─ getUserDetailsForCircles.ts
│  │  ├─ getUserMessages.ts
│  │  ├─ getUsers.ts
│  │  ├─ getUsersForMessageSearch.ts
│  │  └─ userDetailsForDashboard.ts
│  ├─ globals.css
│  ├─ layout.tsx
│  ├─ loadingPage.tsx
│  └─ postActions
│     ├─ create-content.ts
│     ├─ revalidate-feed.ts
│     └─ subscribe-email.ts
├─ broadcastTest.ts
├─ compare-ids.js
├─ components
│  ├─ custom-ui
│  │  ├─ api-alert.tsx
│  │  ├─ api-list.tsx
│  │  ├─ auto-carousel.tsx
│  │  ├─ background-bubbles.tsx
│  │  ├─ build-trust.tsx
│  │  ├─ circles-intro.tsx
│  │  ├─ custom-calender.tsx
│  │  ├─ custom-carousel.tsx
│  │  ├─ data-table.tsx
│  │  ├─ dialogCustomClose.tsx
│  │  ├─ footer.tsx
│  │  ├─ global-free-store.tsx
│  │  ├─ heading.tsx
│  │  ├─ hero.tsx
│  │  ├─ input-tags.tsx
│  │  ├─ language-switcher.tsx
│  │  ├─ last-home-ad.tsx
│  │  ├─ logo.tsx
│  │  ├─ LottiePlayer.tsx
│  │  ├─ modal-sign-in.tsx
│  │  ├─ modal-sign-up.tsx
│  │  ├─ modals
│  │  │  ├─ alert-modal.tsx
│  │  │  └─ auth-modal.tsx
│  │  ├─ n-progress.tsx
│  │  ├─ navbar.tsx
│  │  ├─ new-user-banner.tsx
│  │  ├─ notification-modal.tsx
│  │  ├─ patched-dropdown.tsx
│  │  ├─ providers
│  │  │  ├─ app-ready-provider.tsx
│  │  │  ├─ circles-layout-inner.tsx
│  │  │  ├─ new-user-provider.tsx
│  │  │  ├─ routes-swr.tsx
│  │  │  ├─ themeProvider.tsx
│  │  │  └─ verification-success-provider.tsx
│  │  ├─ realTimeProvider.tsx
│  │  ├─ referral-capture.tsx
│  │  ├─ referral-linker.tsx
│  │  ├─ resource-pack-modal.tsx
│  │  ├─ reusableTooltip.tsx
│  │  ├─ revalidate-button.tsx
│  │  ├─ server-sign-in.tsx
│  │  ├─ setTheme.tsx
│  │  ├─ tag-input.tsx
│  │  ├─ top-contents.tsx
│  │  ├─ top-vendors.tsx
│  │  ├─ user-avatar.tsx
│  │  ├─ user-profile.tsx
│  │  ├─ why-us-section.tsx
│  │  └─ wrappers
│  │     ├─ navbar-wrapper.tsx
│  │     ├─ referral-wrapper.tsx
│  │     └─ scrollbar-stabilizer.tsx
│  └─ ui
│     ├─ accordion.tsx
│     ├─ alert.tsx
│     ├─ avatar.tsx
│     ├─ badge.tsx
│     ├─ button.tsx
│     ├─ calendar.tsx
│     ├─ card.tsx
│     ├─ carousel.tsx
│     ├─ checkbox.tsx
│     ├─ command.tsx
│     ├─ date-time-picker.tsx
│     ├─ dialog.tsx
│     ├─ drawer.tsx
│     ├─ dropdown-menu.tsx
│     ├─ form.tsx
│     ├─ input.tsx
│     ├─ label.tsx
│     ├─ modal.tsx
│     ├─ pagination.tsx
│     ├─ particles.tsx
│     ├─ popover.tsx
│     ├─ radio-group.tsx
│     ├─ scroll-area.tsx
│     ├─ select.tsx
│     ├─ separator.tsx
│     ├─ sheet.tsx
│     ├─ sidebar.tsx
│     ├─ skeleton.tsx
│     ├─ sonner.tsx
│     ├─ switch.tsx
│     ├─ table.tsx
│     ├─ tabs.tsx
│     ├─ textarea.tsx
│     ├─ toggle-group.tsx
│     ├─ toggle.tsx
│     ├─ tooltip.tsx
│     └─ Untitled-1.ts
├─ components.json
├─ ecosystem.config.js
├─ eslint.config.mjs
├─ hooks
│  ├─ use-clerkAuthRefresh.ts
│  ├─ use-content-stats.ts
│  ├─ use-daily-scheduler.ts
│  ├─ use-mobile.ts
│  ├─ use-newUserToast.ts
│  ├─ use-origin.ts
│  ├─ use-prevent-layout.ts
│  ├─ use-track-click.ts
│  ├─ use-track-view.ts
│  ├─ use-TransactionChatRoom.ts
│  ├─ useBankDetails.ts
│  ├─ useCachedUser.ts
│  ├─ useCollections.ts
│  ├─ useConversationController.ts
│  ├─ useFetchEarnings.ts
│  ├─ useFollower.ts
│  ├─ useMessages.ts
│  ├─ useNotifCounts.ts
│  ├─ useNotifications.ts
│  ├─ useRealtimeMessages.ts
│  ├─ useRealTimeProfileStats.ts
│  ├─ useRootUser.ts
│  └─ useSubmitWithToast.ts
├─ lib
│  ├─ affiliate
│  │  └─ processAffiliate.ts
│  ├─ bankdata.ts
│  ├─ category.ts
│  ├─ check-video.ts
│  ├─ checkClerk.ts
│  ├─ constants
│  │  └─ notification-types.ts
│  ├─ create-modal-context.tsx
│  ├─ createPaystackRecipient.ts
│  ├─ data.ts
│  ├─ earnings-utils.ts
│  ├─ extract-thumbnail.ts
│  ├─ feed
│  │  └─ publicFeed.ts
│  ├─ feedUtils.ts
│  ├─ fetchUserDetails.ts
│  ├─ fonts.ts
│  ├─ generated
│  │  └─ prisma
│  │     ├─ client.d.ts
│  │     ├─ client.js
│  │     ├─ default.d.ts
│  │     ├─ default.js
│  │     ├─ edge.d.ts
│  │     ├─ edge.js
│  │     ├─ index-browser.js
│  │     ├─ index.d.ts
│  │     ├─ index.js
│  │     ├─ libquery_engine-debian-openssl-1.1.x.so.node
│  │     ├─ libquery_engine-debian-openssl-3.0.x.so.node
│  │     ├─ package.json
│  │     ├─ query_engine-windows.dll.node
│  │     ├─ query_engine-windows.dll.node.tmp45036
│  │     ├─ query_engine-windows.dll.node.tmp7472
│  │     ├─ query_engine-windows.dll.node.tmp8500
│  │     ├─ query_engine_bg.js
│  │     ├─ query_engine_bg.wasm
│  │     ├─ runtime
│  │     │  ├─ edge-esm.js
│  │     │  ├─ edge.js
│  │     │  ├─ index-browser.d.ts
│  │     │  ├─ index-browser.js
│  │     │  ├─ library.d.ts
│  │     │  ├─ library.js
│  │     │  ├─ react-native.js
│  │     │  ├─ wasm-compiler-edge.js
│  │     │  └─ wasm-engine-edge.js
│  │     ├─ schema.prisma
│  │     ├─ wasm-edge-light-loader.mjs
│  │     ├─ wasm-worker-loader.mjs
│  │     ├─ wasm.d.ts
│  │     └─ wasm.js
│  ├─ getTrendingContents.ts
│  ├─ nprogress-controller.ts
│  ├─ prismadb.ts
│  ├─ roles.ts
│  ├─ seo.ts
│  ├─ server
│  │  ├─ getAvatarDetails.ts
│  │  ├─ getDashboardStats.ts
│  │  ├─ getUserCached.ts
│  │  ├─ getUserCollections.ts
│  │  ├─ getUserCount.ts
│  │  ├─ getUserDbId.ts
│  │  ├─ getUserNameCached.ts
│  │  └─ getUserProfileStats.ts
│  ├─ socket.ts
│  ├─ supabaseClient.tsx
│  ├─ supabaseServer.ts
│  ├─ uploadAndCompressImage.ts
│  ├─ uploadSupabase.ts
│  ├─ user-details-context.tsx
│  ├─ user-select.ts
│  ├─ utils.ts
│  └─ zoho.ts
├─ middleware.ts
├─ next-env.d.ts
├─ next.config.ts
├─ package.json
├─ pnpm-lock.yaml
├─ postcss.config.mjs
├─ prisma
│  └─ schema.prisma
├─ public
│  ├─ 1.png
│  ├─ 2.png
│  ├─ 3.png
│  ├─ 4.png
│  ├─ 5.png
│  ├─ apple-touch-icon.png
│  ├─ assets
│  │  ├─ 1 Month.svg
│  │  ├─ 1 week.svg
│  │  ├─ 12-Hour.svg
│  │  ├─ 30 mins.svg
│  │  ├─ 4b50a7e6-1a7c-4f3b-8a46-038480dc6d2b.png
│  │  ├─ about-us-circle.jpg
│  │  ├─ about-us-circle.png
│  │  ├─ about-us-hero.avif
│  │  ├─ about-us-journey.png
│  │  ├─ Bigin integration with Next.js.html
│  │  ├─ Bigin integration with Next.js_files
│  │  │  ├─ a288437eb8ffedb144a552115340bf13
│  │  │  ├─ ansi-1f6vhsjh.css
│  │  │  ├─ codemirror-nauedrd6.css
│  │  │  ├─ comments-plugin-tah3dlup.css
│  │  │  ├─ conversation-small-mtta3ozz.css
│  │  │  ├─ ecd882e5-15b7-4dba-8198-94a8849974f9.png
│  │  │  ├─ FormattedText-iztk4amh.css
│  │  │  ├─ prosemirror-eh65ggsy.css
│  │  │  └─ root-ilxovqci.css
│  │  ├─ Connect.lottie
│  │  ├─ contacts.lottie
│  │  ├─ doodle.png
│  │  ├─ empty-products.png
│  │  ├─ empty_circle.png
│  │  ├─ empty_contents.png
│  │  ├─ file.svg
│  │  ├─ founders
│  │  │  ├─ godwin.png
│  │  │  ├─ nonso.png
│  │  │  └─ uzoka.jpg
│  │  ├─ hourglass.lottie
│  │  ├─ illustration.png
│  │  ├─ join-the-movement.png
│  │  ├─ logo.png
│  │  ├─ marketing
│  │  │  ├─ 6.png
│  │  │  ├─ 7.png
│  │  │  ├─ about-us.png
│  │  │  ├─ build-trust.png
│  │  │  ├─ carousel-slide-1.png
│  │  │  ├─ carousel-slide-2.png
│  │  │  ├─ carousel-slide-3.png
│  │  │  ├─ cfdssdc.png
│  │  │  ├─ circlesAd1.png
│  │  │  ├─ circlesAd2.png
│  │  │  ├─ circlesAd3.png
│  │  │  ├─ circlesAd4.png
│  │  │  ├─ dashboard mobile .png
│  │  │  ├─ dashboard pc.png
│  │  │  ├─ earn.png
│  │  │  ├─ Fitness, Health, Gym, Workout Quote Facebook Post Template with Two Images of Women and Website Link (4).png
│  │  │  ├─ founders.png
│  │  │  ├─ growCircle.png
│  │  │  ├─ hero.png
│  │  │  ├─ mobile dash.png
│  │  │  ├─ now d.png
│  │  │  ├─ our-products.png
│  │  │  └─ pc dash.png
│  │  ├─ messages.lottie
│  │  ├─ no-data.lottie
│  │  ├─ no-image.webp
│  │  ├─ non-user-in-profile.png
│  │  ├─ shocked-emoji.png
│  │  ├─ sixPackBundle.png
│  │  ├─ stock1.jfif
│  │  ├─ stock2.jpg
│  │  ├─ stock3.jpg
│  │  ├─ stock4.jpg
│  │  ├─ targeted12h.png
│  │  ├─ targeted1h.png
│  │  ├─ targeted6h.png
│  │  ├─ twelvePackBundle.png
│  │  ├─ user-avatar.png
│  │  ├─ visibility12h.png
│  │  ├─ visibility1h.png
│  │  ├─ visibility6h.png
│  │  └─ WalkingPencil.lottie
│  ├─ browserconfig.xml
│  ├─ favicon-32x32.ico
│  ├─ favicon.ico
│  ├─ fonts
│  │  └─ GT-Super-Display-Bold-Italic-Trial.otf
│  ├─ globe.svg
│  ├─ GT-font
│  │  ├─ Grilli-Type-Trial-Fonts-EULA.pdf
│  │  └─ GT-Super
│  │     ├─ GT-Super-Display-Light-Italic-Trial.otf
│  │     ├─ GT-Super-Display-Medium-Italic-Trial.otf
│  │     ├─ GT-Super-Display-Regular-Italic-Trial.otf
│  │     ├─ GT-Super-Display-Super-Italic-Trial.otf
│  │     ├─ GT-Super-Text-Black-Italic-Trial.otf
│  │     ├─ GT-Super-Text-Bold-Italic-Trial.otf
│  │     ├─ GT-Super-Text-Book-Italic-Trial.otf
│  │     ├─ GT-Super-Text-Medium-Italic-Trial.otf
│  │     └─ GT-Super-Text-Regular-Italic-Trial.otf
│  ├─ logos
│  │  ├─ mb_logo_black_body_black_bg.png
│  │  ├─ mb_logo_black_text_transparent.svg
│  │  ├─ mb_logo_white_body_black_bg.png
│  │  ├─ mb_og_captcha.png
│  │  ├─ mb_transparent_captcha.svg
│  │  ├─ mb_white_text_transparent.svg
│  │  ├─ only_logo_black_body_black_bg.png
│  │  └─ only_logo_transparent.svg
│  ├─ map-marker.webp
│  ├─ messageSound.mp3
│  ├─ next.svg
│  ├─ og-image.png
│  ├─ site.webmanifest
│  └─ vercel.svg
├─ tailwind.config.ts
├─ tsconfig.json
└─ types
   ├─ ffmpeg-js.d.ts
   ├─ finalNew.ts
   ├─ finalSchema.ts
   ├─ globals.d.ts
   ├─ mbSchema.ts
   └─ schemaTypes.ts

```
```
version21
├─ .env
├─ .env.local
├─ .well-known
├─ app
│  ├─ (auth)
│  │  └─ auth
│  │     ├─ callback
│  │     │  └─ route.ts
│  │     ├─ code-error
│  │     │  └─ page.tsx
│  │     ├─ page.tsx
│  │     └─ reset-password
│  │        └─ page.tsx
│  ├─ (routes)
│  │  └─ dashboard
│  │     ├─ layout.tsx
│  │     ├─ page.tsx
│  │     └─ _components
│  │        ├─ dash-nav.tsx
│  │        ├─ dashboard-mobile-nav.tsx
│  │        ├─ page-title.tsx
│  │        ├─ web-nav.tsx
│  │        └─ web-topNav.tsx
│  ├─ api
│  │  ├─ users
│  │  │  └─ raw-data
│  │  │     └─ route.ts
│  │  └─ webpushr-sid
│  │     └─ route.ts
│  ├─ contexts
│  │  └─ auth-modal-context.tsx
│  ├─ error.tsx
│  ├─ globals.css
│  ├─ layout.tsx
│  ├─ loadingPage.tsx
│  └─ page.tsx
├─ components
│  ├─ custom-ui
│  │  ├─ api-alert.tsx
│  │  ├─ api-list.tsx
│  │  ├─ auth-card.tsx
│  │  ├─ auto-carousel.tsx
│  │  ├─ background-bubbles.tsx
│  │  ├─ build-trust.tsx
│  │  ├─ circles-intro.tsx
│  │  ├─ custom-calender.tsx
│  │  ├─ custom-carousel.tsx
│  │  ├─ data-table.tsx
│  │  ├─ dialogCustomClose.tsx
│  │  ├─ footer.tsx
│  │  ├─ global-free-store.tsx
│  │  ├─ heading.tsx
│  │  ├─ hero.tsx
│  │  ├─ input-tags.tsx
│  │  ├─ language-switcher.tsx
│  │  ├─ last-home-ad.tsx
│  │  ├─ logo.tsx
│  │  ├─ LottiePlayer.tsx
│  │  ├─ modal-sign-in.tsx
│  │  ├─ modal-sign-up.tsx
│  │  ├─ modals
│  │  │  ├─ alert-modal.tsx
│  │  │  └─ auth-modal.tsx
│  │  ├─ n-progress.tsx
│  │  ├─ navbar.tsx
│  │  ├─ new-user-banner.tsx
│  │  ├─ notification-modal.tsx
│  │  ├─ patched-dropdown.tsx
│  │  ├─ providers
│  │  │  ├─ app-ready-provider.tsx
│  │  │  ├─ circles-layout-inner.tsx
│  │  │  ├─ new-user-provider.tsx
│  │  │  ├─ routes-swr.tsx
│  │  │  ├─ themeProvider.tsx
│  │  │  └─ verification-success-provider.tsx
│  │  ├─ realTimeProvider.tsx
│  │  ├─ referral-capture.tsx
│  │  ├─ referral-linker.tsx
│  │  ├─ resource-pack-modal.tsx
│  │  ├─ reusableTooltip.tsx
│  │  ├─ revalidate-button.tsx
│  │  ├─ server-sign-in.tsx
│  │  ├─ setTheme.tsx
│  │  ├─ tag-input.tsx
│  │  ├─ top-contents.tsx
│  │  ├─ top-vendors.tsx
│  │  ├─ user-avatar.tsx
│  │  ├─ user-profile.tsx
│  │  ├─ webpushr-sid-capture.tsx
│  │  ├─ why-us-section.tsx
│  │  └─ wrappers
│  │     ├─ navbar-wrapper.tsx
│  │     ├─ referral-wrapper.tsx
│  │     └─ scrollbar-stabilizer.tsx
│  └─ ui
│     ├─ accordion.tsx
│     ├─ alert.tsx
│     ├─ avatar.tsx
│     ├─ badge.tsx
│     ├─ button.tsx
│     ├─ calendar.tsx
│     ├─ card.tsx
│     ├─ carousel.tsx
│     ├─ checkbox.tsx
│     ├─ command.tsx
│     ├─ date-time-picker.tsx
│     ├─ dialog.tsx
│     ├─ drawer.tsx
│     ├─ dropdown-menu.tsx
│     ├─ form.tsx
│     ├─ input.tsx
│     ├─ label.tsx
│     ├─ modal.tsx
│     ├─ pagination.tsx
│     ├─ particles.tsx
│     ├─ popover.tsx
│     ├─ radio-group.tsx
│     ├─ scroll-area.tsx
│     ├─ select.tsx
│     ├─ separator.tsx
│     ├─ sheet.tsx
│     ├─ sidebar.tsx
│     ├─ skeleton.tsx
│     ├─ sonner.tsx
│     ├─ switch.tsx
│     ├─ table.tsx
│     ├─ tabs.tsx
│     ├─ textarea.tsx
│     ├─ toggle-group.tsx
│     ├─ toggle.tsx
│     ├─ tooltip.tsx
│     └─ Untitled-1.ts
├─ components.json
├─ ecosystem.config.js
├─ eslint.config.mjs
├─ hooks
│  ├─ use-auth.ts
│  ├─ use-clerkAuthRefresh.ts
│  ├─ use-content-stats.ts
│  ├─ use-daily-scheduler.ts
│  ├─ use-mobile.ts
│  ├─ use-newUserToast.ts
│  ├─ use-origin.ts
│  ├─ use-prevent-layout.ts
│  ├─ use-track-click.ts
│  ├─ use-track-view.ts
│  ├─ use-TransactionChatRoom.ts
│  ├─ useBankDetails.ts
│  ├─ useCachedUser.ts
│  ├─ useCollections.ts
│  ├─ useConversationController.ts
│  ├─ useFetchEarnings.ts
│  ├─ useFollower.ts
│  ├─ useMessages.ts
│  ├─ useNotifCounts.ts
│  ├─ useNotifications.ts
│  ├─ useRealtimeMessages.ts
│  ├─ useRealTimeProfileStats.ts
│  ├─ useRootUser.ts
│  └─ useSubmitWithToast.ts
├─ lib
│  ├─ affiliate
│  │  └─ processAffiliate.ts
│  ├─ bankdata.ts
│  ├─ category.ts
│  ├─ check-video.ts
│  ├─ checkClerk.ts
│  ├─ constants
│  │  └─ notification-types.ts
│  ├─ create-modal-context.tsx
│  ├─ createPaystackRecipient.ts
│  ├─ data.ts
│  ├─ earnings-utils.ts
│  ├─ extract-thumbnail.ts
│  ├─ feed
│  │  └─ publicFeed.ts
│  ├─ feedUtils.ts
│  ├─ fetchUserDetails.ts
│  ├─ fonts.ts
│  ├─ generated
│  │  └─ prisma
│  │     ├─ client.d.ts
│  │     ├─ client.js
│  │     ├─ default.d.ts
│  │     ├─ default.js
│  │     ├─ edge.d.ts
│  │     ├─ edge.js
│  │     ├─ index-browser.js
│  │     ├─ index.d.ts
│  │     ├─ index.js
│  │     ├─ libquery_engine-debian-openssl-1.1.x.so.node
│  │     ├─ libquery_engine-debian-openssl-3.0.x.so.node
│  │     ├─ package.json
│  │     ├─ query_engine-windows.dll.node
│  │     ├─ query_engine-windows.dll.node.tmp45036
│  │     ├─ query_engine-windows.dll.node.tmp7472
│  │     ├─ query_engine-windows.dll.node.tmp8500
│  │     ├─ query_engine_bg.js
│  │     ├─ query_engine_bg.wasm
│  │     ├─ runtime
│  │     │  ├─ edge-esm.js
│  │     │  ├─ edge.js
│  │     │  ├─ index-browser.d.ts
│  │     │  ├─ index-browser.js
│  │     │  ├─ library.d.ts
│  │     │  ├─ library.js
│  │     │  ├─ react-native.js
│  │     │  ├─ wasm-compiler-edge.js
│  │     │  └─ wasm-engine-edge.js
│  │     ├─ schema.prisma
│  │     ├─ wasm-edge-light-loader.mjs
│  │     ├─ wasm-worker-loader.mjs
│  │     ├─ wasm.d.ts
│  │     └─ wasm.js
│  ├─ getTrendingContents.ts
│  ├─ notifications.ts
│  ├─ nprogress-controller.ts
│  ├─ prismadb.ts
│  ├─ roles.ts
│  ├─ seo.ts
│  ├─ server
│  │  ├─ getAvatarDetails.ts
│  │  ├─ getDashboardStats.ts
│  │  ├─ getUserCached.ts
│  │  ├─ getUserCollections.ts
│  │  ├─ getUserCount.ts
│  │  ├─ getUserDbId.ts
│  │  ├─ getUserNameCached.ts
│  │  └─ getUserProfileStats.ts
│  ├─ socket.ts
│  ├─ supabaseClient.tsx
│  ├─ supabaseServer.ts
│  ├─ uploadAndCompressImage.ts
│  ├─ uploadSupabase.ts
│  ├─ user-details-context.tsx
│  ├─ user-select.ts
│  ├─ utils.ts
│  └─ zoho.ts
├─ middleware.ts
├─ next-env.d.ts
├─ next.config.ts
├─ package.json
├─ pnpm-lock.yaml
├─ postcss.config.mjs
├─ prisma
│  └─ schema.prisma
├─ public
│  ├─ 1.png
│  ├─ 2.png
│  ├─ 3.png
│  ├─ 5.png
│  ├─ apple-touch-icon.png
│  ├─ assets
│  │  ├─ 1 Month.svg
│  │  ├─ 1 week.svg
│  │  ├─ 12-Hour.svg
│  │  ├─ 30 mins.svg
│  │  ├─ 4b50a7e6-1a7c-4f3b-8a46-038480dc6d2b.png
│  │  ├─ about-us-circle.jpg
│  │  ├─ about-us-circle.png
│  │  ├─ about-us-hero.avif
│  │  ├─ about-us-journey.png
│  │  ├─ Bigin integration with Next.js.html
│  │  ├─ Bigin integration with Next.js_files
│  │  │  ├─ a288437eb8ffedb144a552115340bf13
│  │  │  ├─ ansi-1f6vhsjh.css
│  │  │  ├─ codemirror-nauedrd6.css
│  │  │  ├─ comments-plugin-tah3dlup.css
│  │  │  ├─ conversation-small-mtta3ozz.css
│  │  │  ├─ ecd882e5-15b7-4dba-8198-94a8849974f9.png
│  │  │  ├─ FormattedText-iztk4amh.css
│  │  │  ├─ prosemirror-eh65ggsy.css
│  │  │  └─ root-ilxovqci.css
│  │  ├─ Connect.lottie
│  │  ├─ contacts.lottie
│  │  ├─ doodle.png
│  │  ├─ empty-products.png
│  │  ├─ empty_circle.png
│  │  ├─ empty_contents.png
│  │  ├─ file.svg
│  │  ├─ founders
│  │  │  ├─ godwin.png
│  │  │  ├─ nonso.png
│  │  │  └─ uzoka.jpg
│  │  ├─ hourglass.lottie
│  │  ├─ illustration.png
│  │  ├─ join-the-movement.png
│  │  ├─ logo.png
│  │  ├─ marketing
│  │  │  ├─ 6.png
│  │  │  ├─ 7.png
│  │  │  ├─ about-us.png
│  │  │  ├─ build-trust.png
│  │  │  ├─ carousel-slide-1.png
│  │  │  ├─ carousel-slide-2.png
│  │  │  ├─ carousel-slide-3.png
│  │  │  ├─ cfdssdc.png
│  │  │  ├─ circlesAd1.png
│  │  │  ├─ circlesAd2.png
│  │  │  ├─ circlesAd3.png
│  │  │  ├─ circlesAd4.png
│  │  │  ├─ dashboard mobile .png
│  │  │  ├─ dashboard pc.png
│  │  │  ├─ earn.png
│  │  │  ├─ Fitness, Health, Gym, Workout Quote Facebook Post Template with Two Images of Women and Website Link (4).png
│  │  │  ├─ founders.png
│  │  │  ├─ growCircle.png
│  │  │  ├─ hero.png
│  │  │  ├─ mobile dash.png
│  │  │  ├─ now d.png
│  │  │  ├─ our-products.png
│  │  │  └─ pc dash.png
│  │  ├─ messages.lottie
│  │  ├─ no-data.lottie
│  │  ├─ no-image.webp
│  │  ├─ non-user-in-profile.png
│  │  ├─ shocked-emoji.png
│  │  ├─ sixPackBundle.png
│  │  ├─ stock1.jfif
│  │  ├─ stock2.jpg
│  │  ├─ stock3.jpg
│  │  ├─ stock4.jpg
│  │  ├─ targeted12h.png
│  │  ├─ targeted1h.png
│  │  ├─ targeted6h.png
│  │  ├─ twelvePackBundle.png
│  │  ├─ user-avatar.png
│  │  ├─ visibility12h.png
│  │  ├─ visibility1h.png
│  │  ├─ visibility6h.png
│  │  └─ WalkingPencil.lottie
│  ├─ browserconfig.xml
│  ├─ favicon-32x32.ico
│  ├─ favicon.ico
│  ├─ fonts
│  │  └─ GT-Super-Display-Bold-Italic-Trial.otf
│  ├─ globe.svg
│  ├─ GT-font
│  │  ├─ Grilli-Type-Trial-Fonts-EULA.pdf
│  │  └─ GT-Super
│  │     ├─ GT-Super-Display-Light-Italic-Trial.otf
│  │     ├─ GT-Super-Display-Medium-Italic-Trial.otf
│  │     ├─ GT-Super-Display-Regular-Italic-Trial.otf
│  │     ├─ GT-Super-Display-Super-Italic-Trial.otf
│  │     ├─ GT-Super-Text-Black-Italic-Trial.otf
│  │     ├─ GT-Super-Text-Bold-Italic-Trial.otf
│  │     ├─ GT-Super-Text-Book-Italic-Trial.otf
│  │     ├─ GT-Super-Text-Medium-Italic-Trial.otf
│  │     └─ GT-Super-Text-Regular-Italic-Trial.otf
│  ├─ logos
│  │  ├─ mb_logo_black_body_black_bg.png
│  │  ├─ mb_logo_black_text_transparent.svg
│  │  ├─ mb_logo_white_body_black_bg.png
│  │  ├─ mb_og_captcha.png
│  │  ├─ mb_transparent_captcha.svg
│  │  ├─ mb_white_text_transparent.svg
│  │  ├─ only_logo_black_body_black_bg.png
│  │  └─ only_logo_transparent.svg
│  ├─ map-marker.webp
│  ├─ messageSound.mp3
│  ├─ next.svg
│  ├─ og-image.png
│  ├─ site.webmanifest
│  ├─ vercel.svg
│  └─ webpushr-sw.js
├─ README.md
├─ tailwind.config.ts
├─ tsconfig.json
├─ types
│  ├─ ffmpeg-js.d.ts
│  ├─ finalNew.ts
│  ├─ finalSchema.ts
│  ├─ globals.d.ts
│  ├─ mbSchema.ts
│  └─ schemaTypes.ts
└─ utils
   └─ supabase
      ├─ admin.ts
      ├─ client.ts
      ├─ middleware.ts
      └─ server.ts

```