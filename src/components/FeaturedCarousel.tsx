import { useCallback, useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { ChevronLeft, ChevronRight } from "lucide-react"
import useEmblaCarousel from "embla-carousel-react"
import Autoplay from "embla-carousel-autoplay"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import defaultImg from "@/assets/default.png"
import type { ArticleListItem } from "@/lib/types"

const reducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

export function FeaturedCarousel({ articles }: { articles: ArticleListItem[] }) {
  const { t } = useTranslation()
  const autoplay = useRef(
    Autoplay({ delay: 6000, stopOnInteraction: true, stopOnMouseEnter: true })
  )
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true },
    reducedMotion() ? [] : [autoplay.current]
  )
  const [selected, setSelected] = useState(0)
  const multiple = articles.length > 1

  const onSelect = useCallback(() => {
    if (emblaApi) setSelected(emblaApi.selectedScrollSnap())
  }, [emblaApi])

  useEffect(() => {
    if (!emblaApi) return
    onSelect()
    emblaApi.on("select", onSelect)
    return () => {
      emblaApi.off("select", onSelect)
    }
  }, [emblaApi, onSelect])

  return (
    <div className="relative overflow-hidden rounded-2xl">
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {articles.map((a) => (
            <Link
              key={a.id}
              to={`/articles/${a.slug}`}
              className="group relative block min-w-0 flex-[0_0_100%]"
            >
              <div className="h-64 w-full bg-muted sm:h-80 lg:h-[420px]">
                <img
                  src={a.coverImageUrl || defaultImg}
                  alt={a.title}
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-8">
                <Badge variant="secondary" className="mb-2 w-fit">
                  {a.categoryName}
                </Badge>
                <h2 className="max-w-2xl text-xl leading-snug font-bold sm:text-3xl">{a.title}</h2>
                <p className="mt-2 line-clamp-2 max-w-2xl text-sm text-white/85 sm:text-base">
                  {a.summary}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium">
                  {t("home.featured.readMore")} <ChevronRight className="size-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {multiple && (
        <>
          <button
            type="button"
            aria-label={t("home.featured.prev")}
            onClick={() => emblaApi?.scrollPrev()}
            className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white transition-colors hover:bg-black/60"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            aria-label={t("home.featured.next")}
            onClick={() => emblaApi?.scrollNext()}
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white transition-colors hover:bg-black/60"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
            {articles.map((a, i) => (
              <button
                key={a.id}
                type="button"
                aria-label={`${i + 1}`}
                onClick={() => emblaApi?.scrollTo(i)}
                className={cn(
                  "size-2 rounded-full transition-colors",
                  i === selected ? "bg-white" : "bg-white/40"
                )}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
