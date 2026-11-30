import React from "react";
import { useApp } from "../context/AppContext";
import { BadgePercent } from "lucide-react";

export const DiscountBanner = () => {
  const { t } = useApp();

  return (
    <div className="discount-banner">
      <div className="discount-banner-deco discount-banner-deco-1" />
      <div className="discount-banner-deco discount-banner-deco-2" />

      <div className="discount-banner-content">
        <div className="discount-banner-badge">
          <BadgePercent size={14} />
          <span>{t.discountPromo}</span>
        </div>
        <h2 className="discount-banner-title">{t.discountTitle}</h2>
        <p className="discount-banner-subtitle">{t.discountSubtitle}</p>
      </div>

      <span className="discount-banner-deco discount-banner-emoji">🍔</span>
    </div>
  );
};