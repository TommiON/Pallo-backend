import Player, { Footedness } from "../../domainCore/Player";

/* Cached Player characteristics, used during Match resolving cycle. Contains only data relevant for match resolution. */

export class CachedPlayerInfo {
    id: number; 
    footedness: Footedness;
    stamina: number;
    pace: number;
    strength: number;
    height: number;
    positioning: number;
    vision: number;
    shooting: number;
    heading: number;
    passing: number;
    tackling: number;
    ballControl: number;
    dribbling: number;
    shotStopping: number;

    constructor(player: Player) {
        if (!player.id) throw new Error("Player with no id can't be used in Match resolving"); 

        this.id = player.id;
        this.footedness = player.footedness;
        this.stamina = player.stamina;
        this.pace = player.pace;
        this.strength = player.strength;
        this.height = player.height;
        this.positioning = player.positioning;
        this.vision = player.vision;
        this.shooting = player.shooting;
        this.heading = player.heading;
        this.passing = player.passing;
        this.tackling = player.tackling;
        this.ballControl = player.ballControl;
        this.dribbling = player.dribbling;
        this.shotStopping = player.shotStopping;
    }
}



