/*
 * A docked sheet: a part that sits over one edge of a pane, beside what the
 * pane holds or under it, and gives way to nothing but the writer. It comes
 * in from its edge, can be carried by its header to another edge, resized by
 * its inner edge, and put away to a strip (under) or a rail (beside) and
 * brought back. What the pane holds gives way to it on the docked side.
 *
 * Peek (peek.js, in the app) and Review (suggest.js, in the editor) are both
 * one of these; its looks are dock.css. This file knows nothing of what a
 * sheet holds. window.wfwDock( options ) makes one, of:
 *
 *   pane      the element the sheet is placed in, in whose pixels it is laid out
 *   el        the sheet (.wfw-dock), a child of pane
 *   head      its header (.wfw-dock__head): what it is carried by
 *   grip      its inner edge (.wfw-dock__grip): what it is resized by
 *   inner     the box that holds its content (.wfw-dock__inner)
 *   drop      the tint that shows where it would dock (.wfw-dock-drop), a child of pane
 *   root      the element that is told a sheet is being dragged (is-dock-dragging); pane by default
 *   state     { dock, side, bottom, folded }, read and written here, kept by the caller:
 *             dock    'right', 'left', 'bottom', or null for wherever there is room
 *             side    the share of the pane's width it takes beside (null: sideWidth)
 *             bottom  the share of its height it takes under (null: bottomHeight())
 *             folded  whether it is put away
 *   defaults  { side, bottom }: what a double-click on the inner edge goes back to
 *   docks     the edges it may dock on; all three by default
 *   phone     a MediaQueryList: while it matches the sheet is only ever under
 *   keepBeside   the sheet is never over the pane: beside it, it is no wider than leaves
 *             the pane minBeside, and a pane too narrow for that has it under
 *   auto( { W, H } )   the edge when state.dock is null; by default under a narrow or tall pane, else on the right
 *   sideWidth, bottomHeight()   its size in px while state has none
 *   minSide, minBottom, minShare, minBeside
 *             the least it is beside (px) and under (px), the least share a
 *             drag leaves it, and the least width (px) the pane keeps beside
 *             it: with less, the sheet is over the pane rather than beside it
 *   inert     what in the header does not start a drag (a selector)
 *   isOpen()  whether the sheet is to be in sight
 *   pushVar   the pane's content gives way to it: the start of the name of a custom property
 *             on the pane, one for each edge ('--x-' gives --x-right, …), that holds the px
 *             the sheet takes of that edge (0px: none)
 *   onShow()  it is about to come in
 *   onLayout( dock )   it is being placed (in or out)
 *   onLook( dock, folded )   it takes the look of that dock and fold
 *   onTap( event )   its header was tapped, not dragged
 *   onChange()   a drag changed state (to save it); onSettled() once it is laid out again
 *
 * It returns { layout( { animate } ), dock(), destroy() }. layout() is called
 * whenever isOpen() or state may have changed.
 */
window.wfwDock = function ( options ) {
    const { pane, el, head, grip, inner, drop, state } = options;
    const root = options.root || pane;
    const DOCKS = options.docks || [ 'right', 'left', 'bottom' ];
    const STRIP = 52; // px: the sheet folded down to its header
    const RAIL = 44; // px: the same beside the pane, where the header stands on end
    const TOP = 56; // px of the pane a full-height sheet leaves in sight, with the pane's buttons
    const EASE = 300; // ms, as in the stylesheet
    const minSide = options.minSide || 300;
    const minBottom = options.minBottom || 160;
    const minShare = options.minShare || 0.2;
    const minBeside = options.minBeside || 420;
    const inert = options.inert || 'button, input';
    const call = ( name, ...args ) => options[ name ] && options[ name ]( ...args );

    // `min` wins when the range is empty.
    const clamp = ( value, min, max ) => Math.max( min, Math.min( max, value ) );

    let shown = null; // where the sheet sits while in sight: { box, dock } (dock null after it was carried off its edge)
    let settleTimer = 0;
    let settleThen = null;
    let pushed = { dock: '', px: 0 };
    let pushTimer = 0;
    const listeners = new AbortController();

    function bounds() {
        const rect = pane.getBoundingClientRect();
        return { W: rect.width, H: rect.height, left: rect.left, top: rect.top };
    }

    // Beside when the pane is wide, under when it's narrow or tall; phones only have under.
    function dockOf( { W, H } = bounds() ) {
        if ( onPhone() ) {
            return 'bottom';
        }
        return allowed( DOCKS.includes( state.dock ) ? state.dock : options.auto ? options.auto( { W, H } ) : ( W < 760 || H > W * 1.1 ? 'bottom' : 'right' ), W );
    }

    const onPhone = () => !! options.phone && options.phone.matches;

    // The edge the sheet takes when it is meant for `dock`: under, when it is to keep beside and the pane has no room for that.
    function allowed( dock, W ) {
        return dock !== 'bottom' && options.keepBeside && W - minSide < minBeside ? 'bottom' : dock;
    }

    // The widest the sheet is beside a pane W wide.
    function maxSide( W ) {
        return options.keepBeside ? Math.max( minSide, W - minBeside ) : W - 80;
    }

    /*
     * The sheet's box for a dock, in the pane's own pixels, and how much of
     * the pane it takes (`push`): beside what the pane holds while that keeps
     * a comfortable width, over it when it wouldn't.
     */
    function geometry( dock, { W, H } = bounds() ) {
        if ( dock === 'bottom' ) {
            const height = state.folded ? STRIP : Math.round( clamp( state.bottom ? H * state.bottom : options.bottomHeight(), minBottom, H - TOP ) );
            return { left: 0, top: H - height, width: W, height, push: Math.min( height, Math.round( H * 0.6 ) ) };
        }
        if ( state.folded ) {
            return { left: dock === 'left' ? 0 : W - RAIL, top: 0, width: RAIL, height: H, push: RAIL };
        }
        const width = Math.round( clamp( state.side ? W * state.side : options.sideWidth, minSide, maxSide( W ) ) );
        return { left: dock === 'left' ? 0 : W - width, top: 0, width, height: H, push: W - width >= minBeside ? width : 0 };
    }

    // The same box, slid out past its edge: where the sheet comes from and goes to.
    function offstage( dock, box, { W, H } ) {
        return dock === 'bottom' ? { ...box, top: H } : { ...box, left: dock === 'left' ? -box.width : W };
    }

    function place( target, box ) {
        Object.assign( target.style, { left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px' } );
    }

    // Placed at once, without easing (a reflow in between, so the next change eases from here).
    function placeStill( box, transform = '' ) {
        el.classList.add( 'is-still' );
        place( el, box );
        el.style.transform = transform;
        el.getBoundingClientRect();
        el.classList.remove( 'is-still' );
    }

    /*
     * The sheet moves by transform only, which the browser animates without
     * laying its content out again on every frame. Between two boxes on the
     * same edge it is laid out once at the larger of them (`cover`), slides,
     * and takes its final size when it has arrived.
     */
    function cover( a, b, dock, { W, H } ) {
        if ( dock === 'bottom' ) {
            const height = Math.max( a.height, b.height );
            return { left: 0, top: H - height, width: W, height };
        }
        const width = Math.max( a.width, b.width );
        return { left: dock === 'left' ? 0 : W - width, top: 0, width, height: H };
    }

    // How far the cover box is moved to show `box`: down, or toward the edge it is docked on.
    function offset( box, big, dock ) {
        if ( dock === 'bottom' ) {
            return `translate3d( 0, ${ box.top - big.top }px, 0 )`;
        }
        const dx = dock === 'left' ? box.left + box.width - big.left - big.width : box.left - big.left;
        return `translate3d( ${ dx }px, 0, 0 )`;
    }

    // Finishes a slide under way at once: the sheet takes its final box.
    function settle() {
        clearTimeout( settleTimer );
        const then = settleThen;
        settleThen = null;
        if ( then ) {
            then();
        }
    }

    function slide( from, to, dock, box, then = null ) {
        settle();
        const big = cover( from, to, dock, box );
        placeStill( big, offset( from, big, dock ) );
        el.style.transform = offset( to, big, dock );
        settleThen = () => {
            placeStill( to );
            if ( then ) {
                then();
            }
        };
        settleTimer = setTimeout( settle, EASE );
    }

    // From somewhere else (where it was let go after being carried) into its box: a move, and its size at once.
    function flip( from, to ) {
        settle();
        placeStill( to, `translate3d( ${ from.left - to.left }px, ${ from.top - to.top }px, 0 )` );
        el.style.transform = '';
    }

    // What the pane holds gives way under the sheet: after the sheet has slid over it when it grows, at once when it shrinks.
    function setPush( px, dock ) {
        const apply = () => {
            pushed = { dock, px };
            if ( options.pushVar ) {
                DOCKS.forEach( ( d ) => pane.style.setProperty( options.pushVar + d, d === dock && px ? px + 'px' : '0px' ) );
            }
        };
        clearTimeout( pushTimer );
        if ( px > 0 && ( px > pushed.px || dock !== pushed.dock ) ) {
            pushTimer = setTimeout( apply, EASE );
        } else if ( px !== pushed.px || dock !== pushed.dock ) {
            apply();
        }
    }

    function layout( { animate = true } = {} ) {
        const open = !! options.isOpen();
        if ( ! open && ! shown ) {
            return; // Nothing to place, and nothing to take away.
        }
        const box = bounds();
        const dock = dockOf( box );
        // Its look for the dock and fold. Folding away, the sheet keeps its full look while it slides, and folds when it's there.
        const look = () => {
            [ 'right', 'left', 'bottom' ].forEach( ( d ) => el.classList.toggle( 'is-' + d, d === dock ) ); // every edge, not only DOCKS: none is left on
            el.classList.toggle( 'is-folded', !! state.folded );
            call( 'onLook', dock, !! state.folded );
        };
        const comesIn = open && ! shown && box.W > 0 && box.H > 0;
        if ( comesIn ) {
            // A slide out still under way ends first, so it does not hide the sheet once it is back.
            settle();
            // In the page with its look before it is measured: its size may follow what it holds.
            el.hidden = false;
            look();
            call( 'onShow' );
        }
        const to = geometry( dock, box );
        call( 'onLayout', dock );
        el.classList.toggle( 'is-over', to.push < ( dock === 'bottom' ? to.height : to.width ) );
        if ( ! open ) {
            // Goes back out past its edge.
            const { box: last, dock: edge } = shown;
            shown = null;
            slide( last, offstage( edge || dock, last, box ), edge || dock, box, () => ( el.hidden = true ) );
            setPush( 0, dock );
            return;
        }
        if ( ! box.W || ! box.H ) {
            return; // The pane is out of the layout.
        }
        const foldsAway = state.folded && ! el.classList.contains( 'is-folded' ) && shown?.dock === dock;
        if ( ! foldsAway && ! comesIn ) {
            look();
        }
        if ( ! shown ) {
            // Comes in from its edge.
            slide( offstage( dock, to, box ), to, dock, box );
        } else if ( ! animate ) {
            // Where it is already, or is sliding to: left alone, so a slide under way runs to its end.
            const same = shown.dock === dock && [ 'left', 'top', 'width', 'height' ].every( ( side ) => shown.box[ side ] === to[ side ] );
            if ( ! same ) {
                settle();
                placeStill( to );
            }
        } else if ( shown.dock !== dock ) {
            flip( shown.box, to );
        } else {
            slide( shown.box, to, dock, box, foldsAway ? look : null );
        }
        shown = { box: to, dock };
        setPush( to.push, dock );
    }

    // ---- The header moves the sheet (or, on phones, pulls it up and down); the inner edge resizes it.

    let drag = null;

    const begin = ( event, mode ) => {
        if ( event.button || event.target.closest( inert ) ) {
            return;
        }
        // Nothing of the browser's own starts with it: no text selection, no drag of what's under the pointer.
        event.preventDefault();
        event.stopPropagation();
        try {
            event.currentTarget.setPointerCapture( event.pointerId );
        } catch ( e ) {}
        settle();
        const box = bounds();
        const dock = dockOf( box );
        drag = { mode, dock, bounds: box, frame: 0, next: null, x: event.clientX, y: event.clientY, box: geometry( dock, box ), moved: false, to: dock, size: 0, speed: 0, lastY: event.clientY, lastTime: event.timeStamp };
    };

    const move = ( event ) => {
        if ( ! drag ) {
            return;
        }
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        if ( ! drag.moved ) {
            if ( Math.hypot( dx, dy ) < 6 ) {
                return;
            }
            drag.moved = true;
            root.classList.add( 'is-dock-dragging' );
            if ( drag.mode === 'size' && drag.dock !== 'bottom' ) {
                // Its text keeps the width it had while the edge moves, and wraps again once, when let go.
                inner.style.width = el.offsetWidth + 'px';
                el.classList.add( 'is-sizing' );
            }
            // Under the pane, pulling the header up or down is a resize; carrying it off sideways moves it.
            if ( drag.mode === 'move' && drag.dock === 'bottom' && Math.abs( dy ) > Math.abs( dx ) * 1.2 ) {
                drag.mode = 'size';
            }
        }
        const { W, H } = drag.bounds;
        if ( drag.mode === 'move' ) {
            // The sheet follows the pointer; a tint shows where it would dock.
            el.style.transform = `translate( ${ dx }px, ${ dy }px )`;
            const x = ( event.clientX - drag.bounds.left ) / W;
            const y = ( event.clientY - drag.bounds.top ) / H;
            const to = y > 0.66 ? 'bottom' : x < 0.5 ? 'left' : 'right';
            // An edge it may not dock on: the one beside it that it may.
            drag.to = allowed( DOCKS.includes( to ) ? to : DOCKS.find( ( d ) => d !== 'bottom' ) || 'bottom', W );
            place( drop, geometry( drag.to, drag.bounds ) );
            drop.hidden = drag.to === drag.dock;
            return;
        }
        if ( drag.dock === 'bottom' ) {
            const dt = event.timeStamp - drag.lastTime;
            if ( dt > 0 ) {
                drag.speed = ( event.clientY - drag.lastY ) / dt;
                drag.lastY = event.clientY;
                drag.lastTime = event.timeStamp;
            }
            drag.size = clamp( drag.box.height - dy, STRIP, H - TOP );
            drag.next = { ...drag.box, top: H - drag.size, height: drag.size };
        } else {
            drag.size = clamp( drag.box.width + ( drag.dock === 'left' ? dx : -dx ), RAIL, maxSide( W ) );
            drag.next = { ...drag.box, left: drag.dock === 'left' ? 0 : W - drag.size, width: drag.size };
        }
        // Pointer events can come faster than frames: the sheet is placed once a frame.
        if ( ! drag.frame ) {
            const sizing = drag;
            sizing.frame = requestAnimationFrame( () => {
                sizing.frame = 0;
                place( el, sizing.next );
            } );
        }
    };

    const end = ( event ) => {
        if ( ! drag ) {
            return;
        }
        const done = drag;
        drag = null;
        drop.hidden = true;
        cancelAnimationFrame( done.frame );
        const { W, H } = done.bounds;
        if ( ! done.moved ) {
            if ( event.type !== 'pointerup' || done.mode === 'size' && ! head.contains( event.target ) ) {
                return;
            }
            // A tap on the header: the caller's (it folds the sheet away, or brings it back).
            call( 'onTap', event );
            return;
        }
        if ( done.mode === 'move' ) {
            // Let go where it is, then settle into the dock.
            const rect = el.getBoundingClientRect();
            shown = { box: { left: rect.left - done.bounds.left, top: rect.top - done.bounds.top, width: rect.width, height: rect.height }, dock: null };
            state.dock = done.to;
            state.folded = false;
        } else {
            // Its text wraps to the new width once, here; it slides on from where it was let go.
            inner.style.width = '';
            el.classList.remove( 'is-sizing' );
            if ( done.next ) {
                placeStill( done.next );
                shown = { box: done.next, dock: done.dock };
            }
            if ( done.dock === 'bottom' ) {
                // A flick carries it on: down folds it, up opens it all the way.
                const aim = done.size - done.speed * 220;
                state.folded = aim < 120;
                if ( ! state.folded ) {
                    state.bottom = aim > H * 0.82 ? 1 : Math.max( minShare, aim / H );
                }
            } else {
                // Dragged down to almost nothing, it is put away.
                state.folded = done.size < Math.min( 200, minSide - 40 );
                if ( ! state.folded ) {
                    state.side = clamp( done.size / W, minShare, 0.8 );
                }
            }
        }
        root.classList.remove( 'is-dock-dragging' );
        call( 'onChange' );
        layout();
        call( 'onSettled' );
    };

    const on = ( target, type, listener ) => target.addEventListener( type, listener, { signal: listeners.signal } );
    on( head, 'pointerdown', ( event ) => begin( event, onPhone() ? 'size' : 'move' ) );
    on( grip, 'pointerdown', ( event ) => begin( event, 'size' ) );
    [ head, grip ].forEach( ( part ) => {
        on( part, 'pointermove', move );
        on( part, 'pointerup', end );
        on( part, 'pointercancel', end );
    } );
    // Double-click the edge: back to where the pane would put the sheet, at its usual size.
    on( grip, 'dblclick', () => {
        state.dock = null;
        state.side = options.defaults.side;
        state.bottom = options.defaults.bottom;
        call( 'onChange' );
        layout();
    } );

    // The pane changes size with the window and what is beside it: once a frame at most.
    let frame = 0;
    const relayout = () => {
        if ( ! frame && ( options.isOpen() || ! el.hidden ) ) {
            frame = requestAnimationFrame( () => {
                frame = 0;
                layout( { animate: false } );
            } );
        }
    };
    const observer = new ResizeObserver( relayout );
    observer.observe( pane );
    if ( options.phone ) {
        on( options.phone, 'change', relayout );
    }

    return {
        layout,
        relayout, // the same, once a frame at most and without easing: for a size that follows its content
        dock: () => dockOf(),
        destroy() {
            listeners.abort();
            observer.disconnect();
            cancelAnimationFrame( frame );
            clearTimeout( settleTimer );
            clearTimeout( pushTimer );
            root.classList.remove( 'is-dock-dragging' );
            if ( options.pushVar ) {
                DOCKS.forEach( ( d ) => pane.style.removeProperty( options.pushVar + d ) );
            }
        },
    };
};
