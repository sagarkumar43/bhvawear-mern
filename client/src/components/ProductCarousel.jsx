import { useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import ProductCard from './ProductCard';
import Reveal from './Reveal';

/**
 * Section heading + arrow buttons + product carousel (Swiper).
 * Used for Popular, New Arrivals and Related products.
 */
export default function ProductCarouselSection({ eyebrow, title, description, products, className = 'section', animate = true }) {
  const prevRef = useRef(null);
  const nextRef = useRef(null);
  const Wrap = animate ? Reveal : 'div';

  return (
    <section className={className}>
      <div className="container">
        <div className="section-head-row">
          <Wrap className="section-head left">
            <span className="eyebrow">{eyebrow}</span>
            <h2>{title}</h2>
            {description && <p>{description}</p>}
          </Wrap>
          <Wrap className="carousel-nav">
            <button type="button" className="circle-btn dark" ref={prevRef} aria-label="Previous products"><i className="bi bi-arrow-left" /></button>
            <button type="button" className="circle-btn dark" ref={nextRef} aria-label="Next products"><i className="bi bi-arrow-right" /></button>
          </Wrap>
        </div>
        <Wrap className="carousel-wrap">
          <Swiper
            modules={[Navigation, Pagination]}
            slidesPerView={1.15}
            spaceBetween={16}
            grabCursor
            speed={600}
            pagination={{ clickable: true, dynamicBullets: true }}
            onBeforeInit={swiper => {
              swiper.params.navigation.prevEl = prevRef.current;
              swiper.params.navigation.nextEl = nextRef.current;
            }}
            navigation={{ prevEl: prevRef.current, nextEl: nextRef.current }}
            breakpoints={{
              576: { slidesPerView: 2, spaceBetween: 20 },
              992: { slidesPerView: 3, spaceBetween: 24 },
              1200: { slidesPerView: 4, spaceBetween: 24 }
            }}
          >
            {products.map(p => (
              <SwiperSlide key={p.id}><ProductCard product={p} /></SwiperSlide>
            ))}
          </Swiper>
        </Wrap>
      </div>
    </section>
  );
}
