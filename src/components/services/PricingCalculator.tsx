import { useState, useMemo } from "react";
import type { Ui } from "../../i18n";

const RATE = 10.4;

const MOD_IDS = ["01", "02", "03", "04", "05", "06"];

/** Completa "{n}" en un texto traducido. */
const fill = (text: string, n: number) => text.replace("{n}", String(n));

interface Props {
  t: Ui["pricing"];
}

type HorarioType = "c" | "e" | "247";
type CamHorarioType = "global" | HorarioType;

interface Camera {
  id: number;
  mods: string[];
  horario: CamHorarioType;
}

export default function PricingCalculator({ t }: Props) {
  // En español, separadores de Bolivia: miles con punto y decimales con coma
  const amount = useMemo(
    () =>
      new Intl.NumberFormat(t.numberLocale, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    [t.numberLocale],
  );
  const [defaultHorario, setDefaultHorario] = useState<HorarioType>("c");
  const [currency, setCurrency] = useState<"bs" | "usd">("bs");
  const [nextId, setNextId] = useState(3);
  const [cameras, setCameras] = useState<Camera[]>([
    { id: 1, mods: ["01", "03"], horario: "global" },
    { id: 2, mods: ["03"], horario: "global" },
  ]);

  const totals = useMemo(() => {
    const numCameras = cameras.length;
    let descVolPercent = 0;
    if (numCameras >= 61) descVolPercent = 0.25;
    else if (numCameras >= 31) descVolPercent = 0.2;
    else if (numCameras >= 16) descVolPercent = 0.15;
    else if (numCameras >= 5) descVolPercent = 0.1;

    let subtotalListaUsd = 0;
    let totalDescVolUsd = 0;
    let totalDescHorUsd = 0;
    let finalTotalUsd = 0;

    const getDescHorPercent = (h: string) => {
      if (h === "c") return 0.15;
      if (h === "e") return 0.08;
      return 0;
    };

    const perCameraDetails = cameras.map((cam) => {
      const nMods = cam.mods.length;
      const baseUsd = nMods === 0 ? 0 : 12 + (nMods - 1) * 6;
      subtotalListaUsd += baseUsd;

      const volDiscountUsd = baseUsd * descVolPercent;
      totalDescVolUsd += volDiscountUsd;
      const afterVolUsd = baseUsd - volDiscountUsd;

      const activeHorario =
        cam.horario === "global" ? defaultHorario : cam.horario;
      const horDiscountRate = getDescHorPercent(activeHorario);
      const horDiscountUsd = afterVolUsd * horDiscountRate;
      totalDescHorUsd += horDiscountUsd;

      const finalCamUsd = afterVolUsd - horDiscountUsd;
      finalTotalUsd += finalCamUsd;

      return {
        ...cam,
        baseUsd,
        finalCamUsd,
      };
    });

    return {
      numCameras,
      subtotalListaUsd,
      descVolPercent,
      totalDescVolUsd,
      totalDescHorUsd,
      finalTotalUsd,
      finalTotalBs: finalTotalUsd * RATE,
      perCameraDetails,
    };
  }, [cameras, defaultHorario]);

  const formatPrice = (usdAmount: number) =>
    currency === "usd"
      ? `$${amount.format(usdAmount)}`
      : `Bs ${amount.format(usdAmount * RATE)}`;

  const addCamera = () => {
    setCameras([...cameras, { id: nextId, mods: [], horario: "global" }]);
    setNextId(nextId + 1);
  };

  const removeCamera = (idToRemove: number) => {
    if (cameras.length <= 1) return;
    setCameras(cameras.filter((c) => c.id !== idToRemove));
  };

  const toggleMod = (camId: number, modId: string) => {
    setCameras(
      cameras.map((c) => {
        if (c.id === camId) {
          const hasMod = c.mods.includes(modId);
          return {
            ...c,
            mods: hasMod
              ? c.mods.filter((m) => m !== modId)
              : [...c.mods, modId],
          };
        }
        return c;
      }),
    );
  };

  const updateCameraHorario = (camId: number, newHorario: CamHorarioType) => {
    setCameras(
      cameras.map((c) => (c.id === camId ? { ...c, horario: newHorario } : c)),
    );
  };

  const SectionLabel = ({
    text,
    description,
  }: {
    text: string;
    description?: string;
  }) => (
    <div className="mb-4">
      <div className="flex items-center gap-2">
        <span className="text-base font-semibold text-text">{text}</span>
      </div>
      {description && (
        <p className="mt-1.5 text-sm text-muted font-normal leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );

  return (
    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-20">
      <div className="flex flex-col w-full">
        <div className="mb-14">
          <SectionLabel
            text={t.defaultSchedule}
            description={t.defaultScheduleHelp}
          />
          <div className="relative">
            <select
              aria-label={t.defaultSchedule}
              value={defaultHorario}
              onChange={(e) => setDefaultHorario(e.target.value as HorarioType)}
              className="field cursor-pointer appearance-none !pr-10"
            >
              <option value="c" className="bg-surface text-text">
                {" "}
                {t.business} — {fill(t.discount, 15)}
              </option>
              <option value="e" className="bg-surface text-text">
                {" "}
                {t.extended} — {fill(t.discount, 8)}
              </option>
              <option value="247" className="bg-surface text-text">
                {" "}
                {t.always} — {t.noDiscount}
              </option>
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-muted">
              <svg
                width="14"
                height="14"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="space-y-12">
          <div className="mb-2 border-b border-border-strong pb-6">
            <h2 className="mb-3 text-heading">
              {t.cameras}
            </h2>
            <p className="text-base text-muted font-normal leading-relaxed">
              {t.camerasHelp}
            </p>
          </div>

          {cameras.map((cam, index) => {
            const camDetails = totals.perCameraDetails.find(
              (c) => c.id === cam.id,
            );

            return (
              <div key={cam.id} className="relative flex flex-col gap-8 pt-4">
                <div className="flex items-center justify-between pb-3 border-b border-border-strong">
                  <div className="flex items-center gap-4">
                    <h3 className="text-xl font-semibold">
                      {fill(t.camera, index + 1)}
                    </h3>
                    <span className="text-sm font-semibold tabular-nums text-muted">
                      {camDetails?.finalCamUsd === 0
                        ? t.noModules
                        : formatPrice(camDetails?.finalCamUsd || 0)}
                    </span>
                  </div>
                  {cameras.length > 1 && (
                    <button
                      type="button"
                      aria-label={fill(t.removeCamera, index + 1)}
                      onClick={() => removeCamera(cam.id)}
                      className="flex min-h-11 cursor-pointer items-center gap-1.5 text-sm font-semibold text-danger-light transition-colors duration-200 hover:text-text"
                    >
                      <svg
                        width="14"
                        height="14"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                      {t.remove}
                    </button>
                  )}
                </div>

                <div>
                  <SectionLabel
                    text={t.schedule}
                    description={t.scheduleHelp}
                  />
                  <div className="relative">
                    <select
                      aria-label={fill(t.cameraSchedule, index + 1)}
                      value={cam.horario}
                      onChange={(e) =>
                        updateCameraHorario(
                          cam.id,
                          e.target.value as CamHorarioType,
                        )
                      }
                      className="field cursor-pointer appearance-none !pr-10"
                    >
                      <option value="global" className="bg-surface text-text">
                        {" "}
                        {t.useDefault}{" "}
                      </option>
                      <option value="c" className="bg-surface text-text">
                        {" "}
                        {t.business}{" "}
                      </option>
                      <option value="e" className="bg-surface text-text">
                        {" "}
                        {t.extended}{" "}
                      </option>
                      <option value="247" className="bg-surface text-text">
                        {" "}
                        {t.always}{" "}
                      </option>
                    </select>
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-muted">
                      <svg
                        width="12"
                        height="12"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                <div>
                  <SectionLabel
                    text={t.activeModules}
                    description={t.activeModulesHelp}
                  />
                  <div className="flex flex-wrap gap-2.5">
                    {MOD_IDS.map((modId, modIndex) => {
                      const isActive = cam.mods.includes(modId);
                      return (
                        <button
                          key={modId}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => toggleMod(cam.id, modId)}
                          className={`min-h-11 cursor-pointer rounded-control border px-4 text-sm font-medium transition-colors duration-200 ${
                            isActive
                              ? "border-primary bg-primary text-on-primary"
                              : "border-border-strong bg-transparent text-text hover:bg-surface-2"
                          }`}
                        >
                          {t.modules[modIndex]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={addCamera}
          className="btn btn-secondary mt-12 self-start"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          {t.addCamera}
        </button>
      </div>

      <div className="relative w-full lg:sticky lg:top-24 mt-8 lg:mt-0">
        <div className="flex flex-col items-start rounded-panel border border-border-strong bg-surface p-5 md:p-7">
          <span className="mb-4 font-semibold">
            {t.total}
          </span>

          <div className="mb-2 flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-4xl font-bold tracking-tight tabular-nums lg:text-5xl">
              {formatPrice(totals.finalTotalUsd)}
            </span>
            <span className="font-medium text-muted">
              {t.perMonth}
            </span>
          </div>

          <div className="w-full space-y-3.5 pt-6 mt-1 border-t border-border-strong text-sm">
            <span className="mb-3 block font-semibold">
              {t.breakdown}
            </span>

            <div className="flex justify-between items-center text-sm text-text">
              <span className="font-medium">
                {fill(t.subtotal, totals.numCameras)}
              </span>
              <span className="tabular-nums font-semibold">
                {formatPrice(totals.subtotalListaUsd)}
              </span>
            </div>

            {totals.totalDescVolUsd > 0 ? (
              <div className="flex justify-between items-center font-semibold text-accent text-sm">
                <span>
                  {fill(t.volumeApplied, totals.descVolPercent * 100)}
                </span>
                <span className="tabular-nums">
                  -{formatPrice(totals.totalDescVolUsd)}
                </span>
              </div>
            ) : (
              <div className="flex justify-between items-center text-sm text-muted">
                <span>{t.volume}</span>
                <span>{t.volumeNone}</span>
              </div>
            )}

            {totals.totalDescHorUsd > 0 && (
              <div className="flex justify-between items-center font-semibold text-accent text-sm">
                <span>{t.scheduleDiscount}</span>
                <span className="tabular-nums">
                  -{formatPrice(totals.totalDescHorUsd)}
                </span>
              </div>
            )}
          </div>

          <div className="mt-8 text-sm font-medium text-muted leading-relaxed max-w-[95%]">
            {totals.descVolPercent === 0 ? (
              <span className="font-semibold text-accent">
                {t.volumeTip}
              </span>
            ) : (
              fill(t.volumeDone, totals.descVolPercent * 100)
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
