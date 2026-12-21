## [1.6.0](https://github.com/valmisson/svelte-scrolling/compare/v1.5.1...v1.6.0) (2026-12-21)

### Features

* **actions:** allow modifier clicks on anchor scrollTo links ([#90](https://github.com/valmisson/svelte-scrolling/issues/90)) ([26691a7](https://github.com/valmisson/svelte-scrolling/commit/26691a7cf508f7efb61572275ce6a1b51c72144d))
* **actions:** support update() in scrollTo and scrollRef ([#89](https://github.com/valmisson/svelte-scrolling/issues/89)) ([1a2e3ec](https://github.com/valmisson/svelte-scrolling/commit/1a2e3ec09ef4096c79b07cda316b197507cb607f))
* **core:** export public TypeScript types from entry point ([#88](https://github.com/valmisson/svelte-scrolling/issues/88)) ([0019fe3](https://github.com/valmisson/svelte-scrolling/commit/0019fe336dceb3c556bb43cc3e0b27e1d9e3882d))

### Bug Fixes

* **actions:** keep other references when a scrollRef is destroyed ([#55](https://github.com/valmisson/svelte-scrolling/issues/55)) ([58a6f6a](https://github.com/valmisson/svelte-scrolling/commit/58a6f6a005b13299d526bb216a131419f39cd9a8))
* **actions:** stop triggering scrollTo on touchstart ([#50](https://github.com/valmisson/svelte-scrolling/issues/50)) ([f4b54ac](https://github.com/valmisson/svelte-scrolling/commit/f4b54acb140caa19857c9f42601ee59390e6359d))
* **actions:** sync scrollTo with global options updates ([#87](https://github.com/valmisson/svelte-scrolling/issues/87)) ([e4f905b](https://github.com/valmisson/svelte-scrolling/commit/e4f905b4ace5a08d6fc859d74cd750fc9f805142))
* **build:** add .js extensions to relative esm imports ([#57](https://github.com/valmisson/svelte-scrolling/issues/57)) ([2d48046](https://github.com/valmisson/svelte-scrolling/commit/2d480464175c797bfbad4c2748569ea66c5ff933))
* **core:** accept partial options in setGlobalOptions ([#51](https://github.com/valmisson/svelte-scrolling/issues/51)) ([320e7ed](https://github.com/valmisson/svelte-scrolling/commit/320e7edcf15c10387150d084e89ae88b8dfa4009))
* **core:** apply offset only to active axis in single-axis scrolls ([#82](https://github.com/valmisson/svelte-scrolling/issues/82)) ([898719c](https://github.com/valmisson/svelte-scrolling/commit/898719c78ef1a4b8c22ed4521dd935610587aae4))
* **core:** cancel active scroll animation when a new scroll starts ([#63](https://github.com/valmisson/svelte-scrolling/issues/63)) ([bb42134](https://github.com/valmisson/svelte-scrolling/commit/bb421344a70b3619aa51ad6072cc30958c60f7f0))
* **core:** clean up wheel listener and settle interrupted scrolls ([#60](https://github.com/valmisson/svelte-scrolling/issues/60)) ([9d497bd](https://github.com/valmisson/svelte-scrolling/commit/9d497bd233a262e73f98657f8bfb5d7a5a0e7b06))
* **core:** compute document-relative coordinates in getPosition ([#59](https://github.com/valmisson/svelte-scrolling/issues/59)) ([6a8580a](https://github.com/valmisson/svelte-scrolling/commit/6a8580a344a56a700af17528bc699da4f2e5f64f))
* **core:** finish zero-duration scrolls in one frame ([#52](https://github.com/valmisson/svelte-scrolling/issues/52)) ([20d1e57](https://github.com/valmisson/svelte-scrolling/commit/20d1e57efbed0119be9487cf2468178ab6923686))
* **core:** guard non-finite values and errors in scroll animations ([#85](https://github.com/valmisson/svelte-scrolling/issues/85)) ([f6943d8](https://github.com/valmisson/svelte-scrolling/commit/f6943d8f18544864f6174fe24af74f7e1613f763))
* **core:** ignore explicit undefined options ([#58](https://github.com/valmisson/svelte-scrolling/issues/58)) ([fc36b47](https://github.com/valmisson/svelte-scrolling/commit/fc36b4767db11240095b9518213a18a545c26dd3))
* **core:** interrupt scroll animation on touchstart ([#84](https://github.com/valmisson/svelte-scrolling/issues/84)) ([d830c17](https://github.com/valmisson/svelte-scrolling/commit/d830c178fbe8b0954bad7e5e3f98684570f35bc5))
* **core:** preserve valid id characters when resolving elements ([#56](https://github.com/valmisson/svelte-scrolling/issues/56)) ([b1179d9](https://github.com/valmisson/svelte-scrolling/commit/b1179d9d843547038817b9d4182944c0450e4a71))
* **core:** reject hash-only and match non-ASCII scrollRef references ([#86](https://github.com/valmisson/svelte-scrolling/issues/86)) ([a6487e1](https://github.com/valmisson/svelte-scrolling/commit/a6487e1edfb9ade94e62212cf61f3e6cde709fa1))
* **core:** use instant scroll behavior per animation frame ([#83](https://github.com/valmisson/svelte-scrolling/issues/83)) ([f30e097](https://github.com/valmisson/svelte-scrolling/commit/f30e0979d9aaaaeb9463bbeb3eee16354e6fd77e))
* **functions:** accept zero as a scroll position ([#53](https://github.com/valmisson/svelte-scrolling/issues/53)) ([87a6119](https://github.com/valmisson/svelte-scrolling/commit/87a6119973cadec179d6d7150c4ecc30f9cc0b17))
* **functions:** pass element to scrollElement hooks ([#54](https://github.com/valmisson/svelte-scrolling/issues/54)) ([0345d1f](https://github.com/valmisson/svelte-scrolling/commit/0345d1fb038c885780ff33e27a408e8aef1df211))
* **functions:** preserve perpendicular scroll axis in edge helpers ([#62](https://github.com/valmisson/svelte-scrolling/issues/62)) ([1c3202a](https://github.com/valmisson/svelte-scrolling/commit/1c3202a486a3ad04dde5dd48bb951727041e5ee3))
* **functions:** target max scroll in scrollBottom and scrollRight ([#61](https://github.com/valmisson/svelte-scrolling/issues/61)) ([4d7d37f](https://github.com/valmisson/svelte-scrolling/commit/4d7d37f1efaadb89701c137e94c3c1119f5fa7e8))

## [1.5.1](https://github.com/valmisson/svelte-scrolling/compare/v1.5.0...v1.5.1) (2024-12-03)


### Bug Fixes

* global passive option by default should not be true ([8f56315](https://github.com/valmisson/svelte-scrolling/commit/8f563151e95268b017193b720c0b71c3eedb59bb))



# [1.5.0](https://github.com/valmisson/svelte-scrolling/compare/v1.4.0...v1.5.0) (2024-10-28)


### Features

* add support for id attribute to reference elements ([9535ad8](https://github.com/valmisson/svelte-scrolling/commit/9535ad8ccf9cf8fbdaa89e64d6a8097aa455e4d0))
* add support to svelte 5 ([169d26f](https://github.com/valmisson/svelte-scrolling/commit/169d26f5a11aa8af35f5c3c721278cf42d6e0ca9))



# [1.4.0](https://github.com/valmisson/svelte-scrolling/compare/v1.3.0...v1.4.0) (2024-03-04)


### Bug Fixes

* add offset option to y coordinate ([0766716](https://github.com/valmisson/svelte-scrolling/commit/0766716e911a07963a1bc6167c7aeb8993ec82a7))
* animation doesn't stop when we scroll with the mouse wheel ([d196bcf](https://github.com/valmisson/svelte-scrolling/commit/d196bcf01030b02b2b8a3f635c145a0707253b69)), closes [#17](https://github.com/valmisson/svelte-scrolling/issues/17)
* options passed in a function are overriding global options ([79f948e](https://github.com/valmisson/svelte-scrolling/commit/79f948e3a7b7ae42f276eb0f34b2fccdbeb7056e))


### Features

* add functions `scrollLeft` and `scrollRight` ([79451ab](https://github.com/valmisson/svelte-scrolling/commit/79451ab13cd27d771009303c5a459df5f04ca958))
* horizontal scroll ([3bbff25](https://github.com/valmisson/svelte-scrolling/commit/3bbff251dae7f078e9a764265436fb6145c20e72))


### Reverts

* returns to the last release version ([4f0f9ea](https://github.com/valmisson/svelte-scrolling/commit/4f0f9ea43bdd28dfa67dfba8ec643d4435f5334b))



# [1.3.0](https://github.com/valmisson/svelte-scrolling/compare/v1.2.2...v1.3.0) (2023-10-22)


### Bug Fixes

* removeEventListener ([#14](https://github.com/valmisson/svelte-scrolling/issues/14)) ([68484cf](https://github.com/valmisson/svelte-scrolling/commit/68484cf0c4a87a91c81c396b030fdd036ffaf7ae))
* **warning:** remove creation of source maps ([#12](https://github.com/valmisson/svelte-scrolling/issues/12)) ([093f908](https://github.com/valmisson/svelte-scrolling/commit/093f90834a484055985f9fe7365d7ca292057b31))


### Features

* add flag passive as a global option ([#13](https://github.com/valmisson/svelte-scrolling/issues/13)) ([1f3032a](https://github.com/valmisson/svelte-scrolling/commit/1f3032a54785441bd74fced9af5a4abc62a19315))



## [1.2.2](https://github.com/valmisson/svelte-scrolling/compare/v1.2.1...v1.2.2) (2022-07-30)


### Bug Fixes

* remove duplicate lines ([611f660](https://github.com/valmisson/svelte-scrolling/commit/611f6605b5ccf4738db0e0ccf5a6f56fa9ed5465))


### Reverts

* should keep dist folder and the types ([34019fe](https://github.com/valmisson/svelte-scrolling/commit/34019fe627678b4118881b577d87b2256e8776ee))



## [1.2.1](https://github.com/valmisson/svelte-scrolling/compare/v1.2.0...v1.2.1) (2022-06-04)



# [1.2.0](https://github.com/valmisson/svelte-scrolling/compare/v1.1.1...v1.2.0) (2022-06-04)


### Features

* add onStart and onDone hooks. close [#3](https://github.com/valmisson/svelte-scrolling/issues/3) ([d889e13](https://github.com/valmisson/svelte-scrolling/commit/d889e13514e0ca769a0e2870430f8b1e32a3fd7c))



## [1.1.1](https://github.com/valmisson/svelte-scrolling/compare/v1.1.0...v1.1.1) (2021-10-01)



# [1.1.0](https://github.com/valmisson/svelte-scrolling/compare/v1.0.8...v1.1.0) (2021-08-29)


### Features

* add function `scrollElement` ([#2](https://github.com/valmisson/svelte-scrolling/issues/2)) ([367c72a](https://github.com/valmisson/svelte-scrolling/commit/367c72a68c7e437f2edc5b851aa7e74cb50e1a03))
* add function `scrollPosition` ([aaf23ee](https://github.com/valmisson/svelte-scrolling/commit/aaf23eeb601c035e60ea718c4a3d4bdce526feb1))



## [1.0.8](https://github.com/valmisson/svelte-scrolling/compare/v1.0.7...v1.0.8) (2021-08-27)


### Bug Fixes

* add href to anchor element or cursor pointer to different element ([44f4b51](https://github.com/valmisson/svelte-scrolling/commit/44f4b51032ed2a50b650619f3cf224f92d412471))



## [1.0.7](https://github.com/valmisson/svelte-scrolling/compare/v1.0.6...v1.0.7) (2021-07-03)



## [1.0.6](https://github.com/valmisson/svelte-scrolling/compare/v1.0.5...v1.0.6) (2021-06-23)



## [1.0.5](https://github.com/valmisson/svelte-scrolling/compare/v1.0.4...v1.0.5) (2021-06-23)


### Bug Fixes

* **docs:** remove the `node` param and change the description of the params ([eba0b10](https://github.com/valmisson/svelte-scrolling/commit/eba0b105ffaa7db5ef17ea7ab9aad930fd722eda))



## [1.0.4](https://github.com/valmisson/svelte-scrolling/compare/v1.0.3...v1.0.4) (2021-06-23)



## [1.0.3](https://github.com/valmisson/svelte-scrolling/compare/v1.0.2...v1.0.3) (2021-06-03)



## [1.0.2](https://github.com/valmisson/svelte-scrolling/compare/v1.0.1...v1.0.2) (2021-06-03)


### Bug Fixes

* `node` argument type incompatible in `scrollTo` ([091907c](https://github.com/valmisson/svelte-scrolling/commit/091907c7a704ddb233dd0d5b0631bf3f5912dcf0))
* set the properties of global option in scrolling functions as optional ([5d2579d](https://github.com/valmisson/svelte-scrolling/commit/5d2579d8b1861d60c6711d31d7dc4792175a66a9))



## 1.0.1

### Features

- Add functions `scrollTop` and `scrollBottom` ([584ac3f](https://github.com/valmisson/svelte-scrolling/commit/584ac3f16a4eda4a085d524b8f63c86b373020bc))
- Add `easing` option in scrollTo ([f2f7902](https://github.com/valmisson/svelte-scrolling/commit/f2f7902760d92d5c0c85bf84a59e079e1c3ee6a2))
- Add `setGlobalOptions` method to define global options ([dd1d190](https://github.com/valmisson/svelte-scrolling/commit/dd1d190f7501671f423315f73db321570071b463))
- Add `{ ref, offset, duration } ` options in scrollTo ([286beca](https://github.com/valmisson/svelte-scrolling/commit/286beca5657b8ddbd1346015bfcae174ac7fe3ce))
- Add smooth scroll animation ([2fe07f9](https://github.com/valmisson/svelte-scrolling/commit/2fe07f9b98ef466015447f6b5322177201847f72))
- Add action `scrollTo` and `scrollRef` ([d7483b6](https://github.com/valmisson/svelte-scrolling/commit/d7483b6a50aa192fa0cc67825d1e34536370dc4e))
