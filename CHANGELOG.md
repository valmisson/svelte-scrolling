## [Unreleased]

### Bug Fixes

* pass the resolved element to `onStart` and `onDone` in `scrollElement` ([#44](https://github.com/valmisson/svelte-scrolling/issues/44))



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
